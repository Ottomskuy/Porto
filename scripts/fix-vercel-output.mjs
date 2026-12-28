import { cpSync, existsSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';

const rootDir = process.cwd();
const outputDir = resolve(rootDir, '.vercel', 'output');
const functionsDir = resolve(outputDir, 'functions');
const staticDir = resolve(outputDir, 'static');
const configPath = resolve(outputDir, 'config.json');
const distServerDir = resolve(rootDir, 'dist', 'server');
const distClientDir = resolve(rootDir, 'dist', 'client');

function logTree(dir, depth = 0, maxDepth = 3) {
	if (depth > maxDepth || !existsSync(dir)) return;
	for (const entry of readdirSync(dir, { withFileTypes: true })) {
		const indent = '  '.repeat(depth);
		console.log(`[fix-vercel-output] ${indent}${entry.name}${entry.isDirectory() ? '/' : ''}`);
		if (entry.isDirectory() && entry.name !== 'node_modules') {
			logTree(join(dir, entry.name), depth + 1, maxDepth);
		}
	}
}

function isValidFile(filePath) {
	try {
		return statSync(filePath).isFile();
	} catch {
		return false;
	}
}

function walkFiles(dir) {
	const results = [];
	if (!existsSync(dir)) return results;
	for (const entry of readdirSync(dir, { withFileTypes: true })) {
		const full = join(dir, entry.name);
		if (entry.isDirectory()) {
			results.push(...walkFiles(full));
		} else if (entry.isFile()) {
			results.push(full);
		}
	}
	return results;
}

function findNestedEntryParent(dir, depth = 0, maxDepth = 6) {
	if (depth > maxDepth || !existsSync(dir)) return null;
	for (const entry of readdirSync(dir, { withFileTypes: true })) {
		if (!entry.isDirectory() || entry.name === 'node_modules') continue;
		const sub = join(dir, entry.name);
		const candidate = join(sub, 'dist', 'server', 'entry.mjs');
		if (isValidFile(candidate)) return sub;
		const deeper = findNestedEntryParent(sub, depth + 1, maxDepth);
		if (deeper) return deeper;
	}
	return null;
}

// 1. Ensure all static assets from dist/client/ exist in .vercel/output/static/
if (existsSync(distClientDir)) {
	const clientFiles = walkFiles(distClientDir);
	let missingCount = 0;
	for (const file of clientFiles) {
		const rel = relative(distClientDir, file);
		const dest = join(staticDir, rel);
		if (!isValidFile(dest)) {
			missingCount++;
		}
	}
	if (missingCount > 0) {
		cpSync(distClientDir, staticDir, { recursive: true, force: true, dereference: true });
		console.warn(`[fix-vercel-output] Synced ${missingCount} missing static file(s) from dist/client -> .vercel/output/static`);
	} else {
		console.log(`[fix-vercel-output] OK: .vercel/output/static has all ${clientFiles.length} dist/client file(s).`);
	}
}

// 2. Ensure .vercel/output/config.json has { handle: "filesystem" } before any _render route
if (existsSync(configPath)) {
	try {
		const config = JSON.parse(readFileSync(configPath, 'utf8'));
		if (Array.isArray(config.routes)) {
			const fsIdx = config.routes.findIndex((r) => r && r.handle === 'filesystem');
			const renderIdx = config.routes.findIndex((r) => r && r.dest === '_render');
			if (fsIdx === -1) {
				const insertAt = renderIdx >= 0 ? renderIdx : 0;
				config.routes.splice(insertAt, 0, { handle: 'filesystem' });
				writeFileSync(configPath, JSON.stringify(config, null, '\t'), 'utf8');
				console.warn('[fix-vercel-output] Inserted { handle: "filesystem" } before _render in config.json.');
			} else if (renderIdx !== -1 && fsIdx > renderIdx) {
				const [fsRule] = config.routes.splice(fsIdx, 1);
				config.routes.splice(renderIdx, 0, fsRule);
				writeFileSync(configPath, JSON.stringify(config, null, '\t'), 'utf8');
				console.warn('[fix-vercel-output] Moved { handle: "filesystem" } before _render in config.json.');
			} else {
				console.log('[fix-vercel-output] OK: config.json serves filesystem before _render.');
			}
		}
	} catch (err) {
		console.warn('[fix-vercel-output] Could not inspect config.json:', err?.message || err);
	}
}

// 3. Ensure every .func directory has a valid entry.mjs and matching _astro assets
if (!existsSync(functionsDir)) {
	console.log('[fix-vercel-output] No .vercel/output/functions directory found; skipping.');
	process.exit(0);
}

for (const entry of readdirSync(functionsDir, { withFileTypes: true })) {
	if (!entry.isDirectory() || !entry.name.endsWith('.func')) continue;
	const funcDir = join(functionsDir, entry.name);
	console.log(`[fix-vercel-output] Inspecting ${entry.name}:`);
	logTree(funcDir, 0, 3);

	const vcConfigPath = join(funcDir, '.vc-config.json');
	let handlerRel = 'dist/server/entry.mjs';
	if (existsSync(vcConfigPath)) {
		try {
			const cfg = JSON.parse(readFileSync(vcConfigPath, 'utf8'));
			if (cfg?.handler) handlerRel = cfg.handler;
		} catch {
			// Use default handlerRel
		}
	}

	const expectedHandler = join(funcDir, ...handlerRel.split('/'));
	if (!isValidFile(expectedHandler)) {
		const nestedParent = findNestedEntryParent(funcDir);
		if (nestedParent) {
			console.warn(`[fix-vercel-output] Found nested bundle in ${nestedParent}; copying to ${funcDir}`);
			cpSync(join(nestedParent, 'dist', 'server'), join(funcDir, 'dist', 'server'), {
				recursive: true,
				force: true,
				dereference: true,
			});
			const nestedNm = join(nestedParent, 'node_modules');
			if (existsSync(nestedNm)) {
				cpSync(nestedNm, join(funcDir, 'node_modules'), {
					recursive: true,
					force: true,
					dereference: true,
				});
			}
		}

		if (!isValidFile(expectedHandler) && existsSync(distServerDir)) {
			cpSync(distServerDir, join(funcDir, 'dist', 'server'), {
				recursive: true,
				force: true,
				dereference: true,
			});
			console.log(`[fix-vercel-output] Copied (dereferenced) dist/server -> ${entry.name}/dist/server`);
		}
	}

	if (isValidFile(expectedHandler)) {
		console.log(`[fix-vercel-output] OK: ${entry.name}/${handlerRel} is valid.`);
		const entryContent = readFileSync(expectedHandler, 'utf8');
		const refs = Array.from(new Set(entryContent.match(/_astro\/[^"'`\s\\)]+/g) || []));
		const missingRefs = refs.filter((ref) => !isValidFile(join(staticDir, ...ref.split('/'))));
		if (missingRefs.length > 0) {
			console.warn(`[fix-vercel-output] WARNING: Missing _astro assets in static/: ${missingRefs.join(', ')}`);
		} else if (refs.length > 0) {
			console.log(`[fix-vercel-output] OK: All ${refs.length} referenced _astro asset(s) exist in static/.`);
		}
	}
}
