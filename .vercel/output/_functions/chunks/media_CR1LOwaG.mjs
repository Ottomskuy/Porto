import { t as __exportAll } from "./rolldown-runtime_D3KUYPsf.mjs";
import { r as getAdminSession } from "./supabase_BSN5wp0g.mjs";
// src/pages/api/admin/media.ts
var media_exports = /* @__PURE__ */ __exportAll({
	DELETE: () => DELETE,
	PATCH: () => PATCH,
	POST: () => POST,
	prerender: () => false
});
function json(data, status = 200) {
	return new Response(JSON.stringify(data), {
		status,
		headers: { "Content-Type": "application/json" }
	});
}
function sanitizeFileName(name) {
	return name.replace(/[^a-zA-Z0-9._-]/g, "-").replace(/-+/g, "-");
}
var POST = async ({ request, cookies }) => {
	const session = await getAdminSession(cookies);
	if (!session?.client) return json({ error: "Tidak terautentikasi." }, 401);
	const form = await request.formData();
	const file = form.get("file");
	const eventId = String(form.get("event_id") || "").trim();
	if (!(file instanceof File) || !eventId) return json({ error: "File dan acara tujuan wajib diisi." }, 400);
	const isVideo = file.type.startsWith("video/") || file.name.toLowerCase().endsWith(".mp4");
	const mediaType = isVideo ? "video" : "image";
	const mimeType = file.type || (isVideo ? "video/mp4" : "image/webp");
	const safeName = sanitizeFileName(file.name || (isVideo ? "video.mp4" : "foto.webp"));
	const storagePath = `${eventId}/${Date.now()}-${safeName}`;
	const buffer = new Uint8Array(await file.arrayBuffer());
	const { error: uploadErr } = await session.client.storage.from("dokumentasi").upload(storagePath, buffer, {
		contentType: mimeType,
		upsert: true
	});
	if (uploadErr) return json({ error: uploadErr.message }, 400);
	const { data: pubData } = session.client.storage.from("dokumentasi").getPublicUrl(storagePath);
	const publicUrl = pubData.publicUrl;
	const caption = String(form.get("caption") || "").trim() || null;
	const width = Number(form.get("width")) || null;
	const height = Number(form.get("height")) || null;
	const isHighlight = !isVideo && String(form.get("is_highlight") || "") === "true";
	const sortOrder = Number.isFinite(Number(form.get("sort_order"))) ? Number(form.get("sort_order")) : 0;
	const { data, error } = await session.client.from("media").insert({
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
		sort_order: sortOrder
	}).select("*, events(slug, title)").single();
	if (error) return json({ error: error.message }, 400);
	return json({ media: data }, 201);
};
var PATCH = async ({ request, cookies }) => {
	const session = await getAdminSession(cookies);
	if (!session?.client) return json({ error: "Tidak terautentikasi." }, 401);
	const body = await request.json().catch(() => ({}));
	const id = String(body.id || "").trim();
	if (!id) return json({ error: "ID media wajib diisi." }, 400);
	const updates = {};
	if (body.is_highlight !== void 0) updates.is_highlight = Boolean(body.is_highlight);
	if (body.caption !== void 0) updates.caption = body.caption ? String(body.caption).trim() : null;
	if (body.sort_order !== void 0 && Number.isFinite(Number(body.sort_order))) updates.sort_order = Number(body.sort_order);
	const { data, error } = await session.client.from("media").update(updates).eq("id", id).select("*, events(slug, title)").single();
	if (error) return json({ error: error.message }, 400);
	return json({ media: data });
};
var DELETE = async ({ request, url, cookies }) => {
	const session = await getAdminSession(cookies);
	if (!session?.client) return json({ error: "Tidak terautentikasi." }, 401);
	let id = url.searchParams.get("id") || "";
	if (!id) {
		const body = await request.json().catch(() => ({}));
		id = String(body.id || "").trim();
	}
	if (!id) return json({ error: "ID media wajib diisi." }, 400);
	const { data: row } = await session.client.from("media").select("storage_path").eq("id", id).single();
	if (row?.storage_path) await session.client.storage.from("dokumentasi").remove([row.storage_path]);
	const { error } = await session.client.from("media").delete().eq("id", id);
	if (error) return json({ error: error.message }, 400);
	return json({ ok: true });
};
// \0virtual:astro:page:src/pages/api/admin/media@_@ts
var page = () => media_exports;
export { page };
