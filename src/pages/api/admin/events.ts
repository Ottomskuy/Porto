import type { APIRoute } from 'astro';
import { getAdminSession } from '../../../lib/supabase';

export const prerender = false;

function json(data: unknown, status = 200) {
	return new Response(JSON.stringify(data), {
		status,
		headers: { 'Content-Type': 'application/json' },
	});
}

function slugify(value: string) {
	return value
		.toLowerCase()
		.trim()
		.replace(/[^a-z0-9\s-]/g, '')
		.replace(/\s+/g, '-')
		.replace(/-+/g, '-');
}

export const POST: APIRoute = async ({ request, cookies }) => {
	const session = await getAdminSession(cookies);
	if (!session?.client) return json({ error: 'Tidak terautentikasi.' }, 401);

	const body = await request.json().catch(() => ({}));
	const title = String(body.title || '').trim();
	const slug = slugify(String(body.slug || title));

	if (!title || !slug) {
		return json({ error: 'Judul dan slug acara wajib diisi.' }, 400);
	}

	const payload = {
		title,
		slug,
		role_description: body.role_description ? String(body.role_description).trim() : null,
		summary: body.summary ? String(body.summary).trim() : null,
		event_date: body.event_date ? String(body.event_date).trim() : null,
		year: body.year !== '' && body.year != null && Number.isFinite(Number(body.year)) ? Math.trunc(Number(body.year)) : null,
		category: body.category === 'sma' ? 'sma' : 'kampus',
		sort_order: Number.isFinite(Number(body.sort_order)) ? Math.trunc(Number(body.sort_order)) : 0,
	};

	const { data, error } = await session.client
		.from('events')
		.insert(payload)
		.select('*')
		.single();

	if (error) return json({ error: error.message }, 400);
	return json({ event: data }, 201);
};

export const PATCH: APIRoute = async ({ request, cookies }) => {
	const session = await getAdminSession(cookies);
	if (!session?.client) return json({ error: 'Tidak terautentikasi.' }, 401);

	const body = await request.json().catch(() => ({}));

	if (body.action === 'reorder') {
		const rawOrders = Array.isArray(body.orders) ? body.orders : [];
		if (rawOrders.length === 0) {
			return json({ error: 'Daftar urutan acara kosong.' }, 400);
		}

		const sanitized: Array<{ id: string; sort_order: number }> = [];
		for (const item of rawOrders) {
			const itemId = String(item?.id || '').trim();
			const sortOrder = Number(item?.sort_order);
			if (!itemId || !Number.isFinite(sortOrder)) {
				return json({ error: 'Format urutan acara tidak valid.' }, 400);
			}
			sanitized.push({ id: itemId, sort_order: Math.trunc(sortOrder) });
		}

		const results = await Promise.all(
			sanitized.map((item) =>
				session.client
					.from('events')
					.update({ sort_order: item.sort_order })
					.eq('id', item.id)
			)
		);

		const failed = results.find((res) => res.error);
		if (failed?.error) {
			return json({ error: failed.error.message }, 400);
		}

		return json({ ok: true, orders: sanitized });
	}

	const id = String(body.id || '').trim();
	if (!id) return json({ error: 'ID acara wajib diisi.' }, 400);

	const updates: Record<string, unknown> = {};
	if (body.title !== undefined) {
		const nextTitle = String(body.title).trim();
		if (!nextTitle) return json({ error: 'Judul acara tidak boleh kosong.' }, 400);
		updates.title = nextTitle;
	}
	if (body.slug !== undefined) {
		const nextSlug = slugify(String(body.slug));
		if (!nextSlug) return json({ error: 'Slug acara tidak boleh kosong.' }, 400);
		updates.slug = nextSlug;
	}
	if (body.role_description !== undefined) {
		updates.role_description = body.role_description ? String(body.role_description).trim() : null;
	}
	if (body.summary !== undefined) {
		updates.summary = body.summary ? String(body.summary).trim() : null;
	}
	if (body.event_date !== undefined) {
		updates.event_date = body.event_date ? String(body.event_date).trim() : null;
	}
	if (body.year !== undefined) {
		updates.year =
			body.year !== '' && body.year != null && Number.isFinite(Number(body.year))
				? Math.trunc(Number(body.year))
				: null;
	}
	if (body.category !== undefined) {
		updates.category = body.category === 'sma' ? 'sma' : 'kampus';
	}
	if (body.sort_order !== undefined && Number.isFinite(Number(body.sort_order))) {
		updates.sort_order = Math.trunc(Number(body.sort_order));
	}

	const { data, error } = await session.client
		.from('events')
		.update(updates)
		.eq('id', id)
		.select('*')
		.single();

	if (error) return json({ error: error.message }, 400);
	return json({ event: data });
};

export const DELETE: APIRoute = async ({ request, url, cookies }) => {
	const session = await getAdminSession(cookies);
	if (!session?.client) return json({ error: 'Tidak terautentikasi.' }, 401);

	let id = url.searchParams.get('id') || '';
	if (!id) {
		const body = await request.json().catch(() => ({}));
		id = String(body.id || '').trim();
	}
	if (!id) return json({ error: 'ID acara wajib diisi.' }, 400);

	const { error } = await session.client.from('events').delete().eq('id', id);
	if (error) return json({ error: error.message }, 400);
	return json({ ok: true });
};
