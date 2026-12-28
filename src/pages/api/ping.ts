import type { APIRoute } from 'astro';
import { supabase } from '../../lib/supabase';

export const prerender = false;

const NO_CACHE_HEADERS = {
	'Content-Type': 'application/json; charset=utf-8',
	'Cache-Control': 'no-store, no-cache, must-revalidate',
};

async function pingSupabase(): Promise<{ ok: true; ts: string } | { ok: false; error: string }> {
	if (!supabase) {
		return { ok: false, error: 'Supabase client is not configured.' };
	}

	try {
		const { error } = await supabase.from('events').select('id').limit(1);
		if (error) {
			return { ok: false, error: error.message };
		}
		return { ok: true, ts: new Date().toISOString() };
	} catch (err) {
		const message = err instanceof Error ? err.message : 'Unexpected error while pinging Supabase.';
		return { ok: false, error: message };
	}
}

export const GET: APIRoute = async () => {
	const result = await pingSupabase();
	return new Response(JSON.stringify(result), {
		status: result.ok ? 200 : 500,
		headers: NO_CACHE_HEADERS,
	});
};

export const HEAD: APIRoute = async () => {
	const result = await pingSupabase();
	return new Response(null, {
		status: result.ok ? 200 : 500,
		headers: {
			'Cache-Control': 'no-store, no-cache, must-revalidate',
		},
	});
};
