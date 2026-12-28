import type { APIRoute } from 'astro';
import { ACCESS_COOKIE, supabase } from '../../lib/supabase';

export const prerender = false;

const VALID_KEY_RE = /^(page:(home|galeri)|event:[a-z0-9-]+)$/;

function json(data: unknown, status = 200) {
	return new Response(JSON.stringify(data), {
		status,
		headers: {
			'Content-Type': 'application/json; charset=utf-8',
			'Cache-Control': 'no-store',
		},
	});
}

export const POST: APIRoute = async ({ request, cookies }) => {
	// Skip counting views for authenticated admin sessions
	if (cookies.get(ACCESS_COOKIE)?.value) {
		return json({ ok: true, skipped: true }, 200);
	}

	const body = await request.json().catch(() => null);
	if (!body || typeof body !== 'object') {
		return json({ ok: false, error: 'Payload tidak valid.' }, 400);
	}

	const key = String((body as Record<string, unknown>).key || '').trim();
	if (!VALID_KEY_RE.test(key)) {
		return json({ ok: false, error: 'Key statistik tidak valid.' }, 400);
	}

	const rawLabel = String((body as Record<string, unknown>).label || '').trim();
	const label = (rawLabel || key).slice(0, 120);
	const rawCategory = String((body as Record<string, unknown>).category || '').trim();
	const category = rawCategory === 'event' || key.startsWith('event:') ? 'event' : 'page';

	if (!supabase) {
		return json({ ok: true, skipped: true }, 200);
	}

	try {
		await supabase.rpc('increment_view', {
			p_key: key,
			p_label: label,
			p_category: category,
		});
		return json({ ok: true }, 200);
	} catch {
		// Never surface a 500 to public visitors for analytics
		return json({ ok: false }, 200);
	}
};
