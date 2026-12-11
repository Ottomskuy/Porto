// @ts-check
import { defineConfig } from 'astro/config';
import vercel from '@astrojs/vercel';
import { cpSync, existsSync, lstatSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join, resolve } from 'node:path';

/** @param {string} dir @param {number} depth @param {number} maxDepth */
function logTree(dir, depth = 0, maxDepth = 4) {
	if (depth > maxDepth || !existsSync(dir)) return;
	for (const entry of readdirSync(dir, { withFileTypes: true })) {
		const full = join(dir, entry.name);
		const indent = '  '.repeat(depth);
		console.log(`[vercel-output-fix] ${indent}${entry.name}${entry.isDirectory() ? '/' : ''}`);
		if (entry.isDirectory() && entry.name !== 'node_modules') {
			logTree(full, depth + 1, maxDepth);
		}
	}
}

/** @returns {import('astro').AstroIntegration} */
function vercelOutputFix() {
	return {
		name: 'vercel-output-fix',
		hooks: {
			'astro:build:done': () => {
				const rootDir = process.cwd();
				const functionsDir = resolve(rootDir, '.vercel', 'output', 'functions');
				const distServerDir = resolve(rootDir, 'dist', 'server');

				if (!existsSync(functionsDir)) {
					console.log('[vercel-output-fix] No .vercel/output/functions directory found; skipping.');
					return;
				}

				logTree(functionsDir, 0, 4);

				for (const entry of readdirSync(functionsDir, { withFileTypes: true })) {
					if (!entry.isDirectory() || !entry.name.endsWith('.func')) continue;
					const funcDir = join(functionsDir, entry.name);
					const vcConfigPath = join(funcDir, '.vc-config.json');
					if (!existsSync(vcConfigPath)) continue;

					let handlerRel = '';
					try {
						const cfg = JSON.parse(readFileSync(vcConfigPath, 'utf8'));
						handlerRel = cfg?.handler || '';
					} catch {
						continue;
					}
					if (!handlerRel) continue;

					const expectedHandler = join(funcDir, ...handlerRel.split('/'));
					let handlerValid = false;
					try {
						handlerValid = statSync(expectedHandler).isFile();
					} catch {
						handlerValid = false;
					}

					if (!handlerValid && existsSync(distServerDir)) {
						const targetServerDir = join(funcDir, 'dist', 'server');
						cpSync(distServerDir, targetServerDir, {
							recursive: true,
							force: true,
							dereference: true,
						});
						console.log(`[vercel-output-fix] Copied (dereferenced) dist/server -> ${entry.name}/dist/server`);
					} else {
						console.log(`[vercel-output-fix] Verified handler: ${entry.name}/${handlerRel}`);
					}

					const nmDir = join(funcDir, 'node_modules');
					try {
						const lstat = lstatSync(nmDir);
						if (lstat.isSymbolicLink()) {
							statSync(nmDir);
						}
					} catch {
						console.warn(`[vercel-output-fix] Broken or missing node_modules in ${entry.name}`);
					}
				}
			},
		},
	};
}

// https://astro.build/config
export default defineConfig({
	output: 'server',
	adapter: vercel(),
	integrations: [vercelOutputFix()],
});
