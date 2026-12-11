import { cpSync, existsSync, readdirSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

const rootDir = process.cwd();
const functionsDir = resolve(rootDir, '.vercel', 'output', 'functions');
const distServerDir = resolve(rootDir, 'dist', 'server');

if (!existsSync(functionsDir)) {
	console.log('[fix-vercel-output] No .vercel/output/functions directory found; skipping.');
	process.exit(0);
}

const entries = readdirSync(functionsDir, { withFileTypes: true });
const funcDirs = entries.filter((e) => e.isDirectory() && e.name.endsWith('.func'));

for (const entry of funcDirs) {
	const funcDir = join(functionsDir, entry.name);
	const vcConfigPath = join(funcDir, '.vc-config.json');
	if (!existsSync(vcConfigPath)) continue;

	let vcConfig;
	try {
		vcConfig = JSON.parse(readFileSync(vcConfigPath, 'utf8'));
	} catch {
		continue;
	}

	const handlerRel = vcConfig?.handler;
	if (!handlerRel) continue;

	const expectedHandler = join(funcDir, ...handlerRel.split('/'));
	if (existsSync(expectedHandler)) {
		console.log(`[fix-vercel-output] OK: ${entry.name}/${handlerRel} exists.`);
		continue;
	}

	console.warn(`[fix-vercel-output] Missing ${entry.name}/${handlerRel}. Inspecting ${entry.name}:`);
	for (const sub of readdirSync(funcDir)) {
		console.warn(`  - ${sub}`);
	}

	if (existsSync(distServerDir)) {
		const targetServerDir = join(funcDir, 'dist', 'server');
		cpSync(distServerDir, targetServerDir, { recursive: true, force: true });
		console.log(`[fix-vercel-output] Copied dist/server -> ${entry.name}/dist/server`);
	}
}
