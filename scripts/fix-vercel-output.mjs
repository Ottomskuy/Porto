import { cpSync, existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';

const rootDir = process.cwd();
const functionsDir = resolve(rootDir, '.vercel', 'output', 'functions');
const distServerDir = resolve(rootDir, 'dist', 'server');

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
	if (isValidFile(expectedHandler)) {
		console.log(`[fix-vercel-output] OK: ${entry.name}/${handlerRel} is valid.`);
		continue;
	}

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
