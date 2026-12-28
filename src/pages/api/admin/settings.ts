import type { APIRoute } from 'astro';
import { getAdminSession } from '../../../lib/supabase';

export const prerender = false;

function json(data: unknown, status = 200) {
	return new Response(JSON.stringify(data), {
		status,
		headers: { 'Content-Type': 'application/json; charset=utf-8' },
	});
}

function sanitizeFileName(name: string) {
	return name.replace(/[^a-zA-Z0-9._-]/g, '-').replace(/-+/g, '-');
}

function parseAboutItems(raw: unknown): Array<{ label: string; value: string }> {
	let list: unknown = raw;
	if (typeof raw === 'string') {
		try {
			list = JSON.parse(raw);
		} catch {
			return [];
		}
	}
	if (!Array.isArray(list)) return [];
	return list
		.map((item) => {
			if (!item || typeof item !== 'object') return null;
			const label = String((item as Record<string, unknown>).label || '').trim();
			const value = String((item as Record<string, unknown>).value || '').trim();
			if (!label && !value) return null;
			return { label, value };
		})
		.filter((item): item is { label: string; value: string } => item !== null);
}

export const PATCH: APIRoute = async ({ request, cookies }) => {
	const session = await getAdminSession(cookies);
	if (!session?.client) return json({ error: 'Tidak terautentikasi.' }, 401);

	const contentType = request.headers.get('content-type') || '';
	let heroTitle = '';
	let heroSubtitle = '';
	let heroImageUrl = '';
	let heroImageAlt = '';
	let aboutItems: Array<{ label: string; value: string }> = [];

	if (contentType.includes('multipart/form-data')) {
		const form = await request.formData();
		heroTitle = String(form.get('hero_title') || '').trim();
		heroSubtitle = String(form.get('hero_subtitle') || '').trim();
		heroImageUrl = String(form.get('hero_image_url') || '').trim();
		heroImageAlt = String(form.get('hero_image_alt') || '').trim();
		aboutItems = parseAboutItems(form.get('about_items'));

		const heroFile = form.get('hero_file');
		if (heroFile instanceof File && heroFile.size > 0) {
			const mimeType = heroFile.type || 'image/webp';
			const safeName = sanitizeFileName(heroFile.name || 'hero.webp');
			const storagePath = `hero/${Date.now()}-${safeName}`;
			const buffer = new Uint8Array(await heroFile.arrayBuffer());

			const { error: uploadErr } = await session.client.storage
				.from('dokumentasi')
				.upload(storagePath, buffer, { contentType: mimeType, upsert: true });

			if (uploadErr) return json({ error: uploadErr.message }, 400);

			const { data: pubData } = session.client.storage.from('dokumentasi').getPublicUrl(storagePath);
			heroImageUrl = pubData.publicUrl;
		}
	} else {
		const body = await request.json().catch(() => ({}));
		heroTitle = String(body.hero_title || '').trim();
		heroSubtitle = String(body.hero_subtitle || '').trim();
		heroImageUrl = String(body.hero_image_url || '').trim();
		heroImageAlt = String(body.hero_image_alt || '').trim();
		aboutItems = parseAboutItems(body.about_items);
	}

	const payload = {
		id: 1,
		hero_title: heroTitle,
		hero_subtitle: heroSubtitle,
		hero_image_url: heroImageUrl,
		hero_image_alt: heroImageAlt,
		about_items: aboutItems,
		updated_at: new Date().toISOString(),
	};

	const { data, error } = await session.client
		.from('site_settings')
		.upsert(payload, { onConflict: 'id' })
		.select('*')
		.single();

	if (error) return json({ error: error.message }, 400);
	return json({ settings: data });
};

export const DELETE: APIRoute = async ({ request, cookies }) => {
	const session = await getAdminSession(cookies);
	if (!session?.client) return json({ error: 'Tidak terautentikasi.' }, 401);

	const body = await request.json().catch(() => ({}));
	if (body.action !== 'reset_views') {
		return json({ error: 'Aksi tidak dikenal.' }, 400);
	}

	const { error } = await session.client.from('page_views').delete().neq('key', '');
	if (error) return json({ error: error.message }, 400);
	return json({ ok: true });
};
