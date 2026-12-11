import type { APIRoute } from 'astro';
import { supabase, ACCESS_COOKIE, REFRESH_COOKIE } from '../../../lib/supabase';

export const prerender = false;

export const POST: APIRoute = async ({ request, cookies }) => {
	if (!supabase) {
		return new Response(JSON.stringify({ error: 'Konfigurasi Supabase belum tersedia.' }), {
			status: 500,
			headers: { 'Content-Type': 'application/json' },
		});
	}

	let email = '';
	let password = '';
	const contentType = request.headers.get('content-type') || '';

	if (contentType.includes('application/json')) {
		const body = await request.json().catch(() => ({}));
		email = String(body.email || '').trim();
		password = String(body.password || '');
	} else {
		const form = await request.formData();
		email = String(form.get('email') || '').trim();
		password = String(form.get('password') || '');
	}

	if (!email || !password) {
		return new Response(JSON.stringify({ error: 'Email dan kata sandi wajib diisi.' }), {
			status: 400,
			headers: { 'Content-Type': 'application/json' },
		});
	}

	const { data, error } = await supabase.auth.signInWithPassword({ email, password });

	if (error || !data.session) {
		return new Response(JSON.stringify({ error: 'Email atau kata sandi salah.' }), {
			status: 401,
			headers: { 'Content-Type': 'application/json' },
		});
	}

	const cookieOpts = {
		httpOnly: true,
		sameSite: 'lax' as const,
		path: '/',
		secure: import.meta.env.PROD,
		maxAge: 60 * 60 * 24 * 7,
	};

	cookies.set(ACCESS_COOKIE, data.session.access_token, cookieOpts);
	cookies.set(REFRESH_COOKIE, data.session.refresh_token, cookieOpts);

	return new Response(JSON.stringify({ ok: true }), {
		status: 200,
		headers: { 'Content-Type': 'application/json' },
	});
};
