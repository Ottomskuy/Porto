import type { APIRoute } from 'astro';
import { ACCESS_COOKIE, REFRESH_COOKIE } from '../../../lib/supabase';

export const prerender = false;

export const POST: APIRoute = async ({ cookies }) => {
	cookies.delete(ACCESS_COOKIE, { path: '/' });
	cookies.delete(REFRESH_COOKIE, { path: '/' });

	return new Response(JSON.stringify({ ok: true }), {
		status: 200,
		headers: { 'Content-Type': 'application/json' },
	});
};
