import type { APIRoute } from 'astro';
import { getAdminSession } from '../../../lib/supabase';

export const prerender = false;

function json(data: unknown, status = 200) {
	return new Response(JSON.stringify(data), {
		status,
		headers: { 'Content-Type': 'application/json' },
	});
}

function sanitizeFileName(name: string) {
	return name.replace(/[^a-zA-Z0-9._-]/g, '-').replace(/-+/g, '-');
}

export const POST: APIRoute = async ({ request, cookies }) => {
	const session = await getAdminSession(cookies);
	if (!session?.client) return json({ error: 'Tidak terautentikasi.' }, 401);

	const form = await request.formData();
	const file = form.get('file');
	const eventId = String(form.get('event_id') || '').trim();

	if (!(file instanceof File) || !eventId) {
		return json({ error: 'File dan acara tujuan wajib diisi.' }, 400);
	}

	const isVideo = file.type.startsWith('video/') || file.name.toLowerCase().endsWith('.mp4');
	const mediaType = isVideo ? 'video' : 'image';
	const mimeType = file.type || (isVideo ? 'video/mp4' : 'image/webp');
	const safeName = sanitizeFileName(file.name || (isVideo ? 'video.mp4' : 'foto.webp'));
	const storagePath = `${eventId}/${Date.now()}-${safeName}`;

	const buffer = new Uint8Array(await file.arrayBuffer());
	const { error: uploadErr } = await session.client.storage
		.from('dokumentasi')
		.upload(storagePath, buffer, { contentType: mimeType, upsert: true });

	if (uploadErr) return json({ error: uploadErr.message }, 400);

	const { data: pubData } = session.client.storage.from('dokumentasi').getPublicUrl(storagePath);
	const publicUrl = pubData.publicUrl;

	const caption = String(form.get('caption') || '').trim() || null;
	const width = Number(form.get('width')) || null;
	const height = Number(form.get('height')) || null;
	const isHighlight = !isVideo && String(form.get('is_highlight') || '') === 'true';
	const rawSort = Number(form.get('sort_order'));
	const sortOrder = Number.isFinite(rawSort) ? Math.trunc(rawSort) : 0;

	const { data, error } = await session.client
		.from('media')
		.insert({
			event_id: eventId,
			url: publicUrl,
			file_url: publicUrl,
			storage_path: storagePath,
			file_name: file.name,
			mime_type: mimeType,
			media_type: mediaType,
			caption,
			width,
			height,
			is_highlight: isHighlight,
			sort_order: sortOrder,
		})
		.select('*, events(slug, title)')
		.single();

	if (error) return json({ error: error.message }, 400);
	return json({ media: data }, 201);
};

export const PATCH: APIRoute = async ({ request, cookies }) => {
	const session = await getAdminSession(cookies);
	if (!session?.client) return json({ error: 'Tidak terautentikasi.' }, 401);

	const contentType = request.headers.get('content-type') || '';

	if (contentType.includes('multipart/form-data')) {
		const form = await request.formData();
		const id = String(form.get('id') || '').trim();
		if (!id) return json({ error: 'ID media wajib diisi.' }, 400);

		const updates: Record<string, unknown> = {};
		const eventId = String(form.get('event_id') || '').trim();
		if (form.has('event_id') && eventId) updates.event_id = eventId;
		if (form.has('caption')) {
			const c = String(form.get('caption') || '').trim();
			updates.caption = c || null;
		}
		if (form.has('is_highlight')) {
			updates.is_highlight = String(form.get('is_highlight') || '') === 'true';
		}
		if (form.has('sort_order')) {
			const rawSort = Number(form.get('sort_order'));
			if (Number.isFinite(rawSort)) updates.sort_order = Math.trunc(rawSort);
		}
		if (form.has('poster_url')) {
			const pUrl = String(form.get('poster_url') || '').trim();
			updates.poster_url = pUrl || null;
		}

		const posterFile = form.get('poster');
		if (posterFile instanceof File && posterFile.size > 0) {
			const mimeType = posterFile.type || 'image/webp';
			const safeName = sanitizeFileName(posterFile.name || 'poster.webp');
			const folder = eventId || 'posters';
			const posterPath = `${folder}/poster-${Date.now()}-${safeName}`;
			const buffer = new Uint8Array(await posterFile.arrayBuffer());
			const { error: uploadErr } = await session.client.storage
				.from('dokumentasi')
				.upload(posterPath, buffer, { contentType: mimeType, upsert: true });

			if (uploadErr) return json({ error: uploadErr.message }, 400);
			const { data: pubData } = session.client.storage.from('dokumentasi').getPublicUrl(posterPath);
			updates.poster_url = pubData.publicUrl;
		}

		if (Object.keys(updates).length === 0) {
			return json({ error: 'Tidak ada perubahan yang dikirim.' }, 400);
		}

		const { data, error } = await session.client
			.from('media')
			.update(updates)
			.eq('id', id)
			.select('*, events(slug, title)')
			.single();

		if (error) return json({ error: error.message }, 400);
		return json({ media: data });
	}

	const body = await request.json().catch(() => ({}));

	if (body.action === 'reorder') {
		const rawOrders = Array.isArray(body.orders) ? body.orders : [];
		if (rawOrders.length === 0) {
			return json({ error: 'Daftar urutan media kosong.' }, 400);
		}

		const sanitized: Array<{ id: string; sort_order: number }> = [];
		for (const item of rawOrders) {
			const itemId = String(item?.id || '').trim();
			const sortOrder = Number(item?.sort_order);
			if (!itemId || !Number.isFinite(sortOrder)) {
				return json({ error: 'Format urutan media tidak valid.' }, 400);
			}
			sanitized.push({ id: itemId, sort_order: Math.trunc(sortOrder) });
		}

		const results = await Promise.all(
			sanitized.map((item) =>
				session.client
					.from('media')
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
	if (!id) return json({ error: 'ID media wajib diisi.' }, 400);

	const updates: Record<string, unknown> = {};
	if (body.is_highlight !== undefined) updates.is_highlight = Boolean(body.is_highlight);
	if (body.caption !== undefined) updates.caption = body.caption ? String(body.caption).trim() : null;
	if (body.event_id !== undefined) {
		const evId = String(body.event_id || '').trim();
		if (evId) updates.event_id = evId;
	}
	if (body.sort_order !== undefined && Number.isFinite(Number(body.sort_order))) {
		updates.sort_order = Math.trunc(Number(body.sort_order));
	}
	if (body.poster_url !== undefined) {
		const pUrl = String(body.poster_url || '').trim();
		updates.poster_url = pUrl || null;
	}

	const { data, error } = await session.client
		.from('media')
		.update(updates)
		.eq('id', id)
		.select('*, events(slug, title)')
		.single();

	if (error) return json({ error: error.message }, 400);
	return json({ media: data });
};

export const DELETE: APIRoute = async ({ request, url, cookies }) => {
	const session = await getAdminSession(cookies);
	if (!session?.client) return json({ error: 'Tidak terautentikasi.' }, 401);

	let id = url.searchParams.get('id') || '';
	if (!id) {
		const body = await request.json().catch(() => ({}));
		id = String(body.id || '').trim();
	}
	if (!id) return json({ error: 'ID media wajib diisi.' }, 400);

	const { data: row } = await session.client
		.from('media')
		.select('storage_path')
		.eq('id', id)
		.maybeSingle();

	if (row?.storage_path && typeof row.storage_path === 'string' && row.storage_path.trim()) {
		try {
			await session.client.storage.from('dokumentasi').remove([row.storage_path]);
		} catch {
			// Ignore storage cleanup errors so DB deletion still succeeds
		}
	}

	const { error } = await session.client.from('media').delete().eq('id', id);
	if (error) return json({ error: error.message }, 400);
	return json({ ok: true });
};
