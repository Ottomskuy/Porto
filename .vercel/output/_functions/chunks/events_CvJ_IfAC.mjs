import { t as __exportAll } from "./rolldown-runtime_D3KUYPsf.mjs";
import { r as getAdminSession } from "./supabase_BSN5wp0g.mjs";
// src/pages/api/admin/events.ts
var events_exports = /* @__PURE__ */ __exportAll({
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
function slugify(value) {
	return value.toLowerCase().trim().replace(/[^a-z0-9\s-]/g, "").replace(/\s+/g, "-").replace(/-+/g, "-");
}
var POST = async ({ request, cookies }) => {
	const session = await getAdminSession(cookies);
	if (!session?.client) return json({ error: "Tidak terautentikasi." }, 401);
	const body = await request.json().catch(() => ({}));
	const title = String(body.title || "").trim();
	const slug = slugify(String(body.slug || title));
	if (!title || !slug) return json({ error: "Judul dan slug acara wajib diisi." }, 400);
	const payload = {
		title,
		slug,
		role_description: body.role_description ? String(body.role_description).trim() : null,
		summary: body.summary ? String(body.summary).trim() : null,
		event_date: body.event_date ? String(body.event_date).trim() : null,
		year: body.year ? Number(body.year) : null,
		category: body.category === "sma" ? "sma" : "kampus",
		sort_order: Number.isFinite(Number(body.sort_order)) ? Number(body.sort_order) : 0
	};
	const { data, error } = await session.client.from("events").insert(payload).select("*").single();
	if (error) return json({ error: error.message }, 400);
	return json({ event: data }, 201);
};
var PATCH = async ({ request, cookies }) => {
	const session = await getAdminSession(cookies);
	if (!session?.client) return json({ error: "Tidak terautentikasi." }, 401);
	const body = await request.json().catch(() => ({}));
	const id = String(body.id || "").trim();
	if (!id) return json({ error: "ID acara wajib diisi." }, 400);
	const updates = {};
	if (body.title !== void 0) updates.title = String(body.title).trim();
	if (body.slug !== void 0) updates.slug = slugify(String(body.slug));
	if (body.role_description !== void 0) updates.role_description = body.role_description ? String(body.role_description).trim() : null;
	if (body.summary !== void 0) updates.summary = body.summary ? String(body.summary).trim() : null;
	if (body.event_date !== void 0) updates.event_date = body.event_date ? String(body.event_date).trim() : null;
	if (body.year !== void 0) updates.year = body.year ? Number(body.year) : null;
	if (body.category !== void 0) updates.category = body.category === "sma" ? "sma" : "kampus";
	if (body.sort_order !== void 0 && Number.isFinite(Number(body.sort_order))) updates.sort_order = Number(body.sort_order);
	const { data, error } = await session.client.from("events").update(updates).eq("id", id).select("*").single();
	if (error) return json({ error: error.message }, 400);
	return json({ event: data });
};
var DELETE = async ({ request, url, cookies }) => {
	const session = await getAdminSession(cookies);
	if (!session?.client) return json({ error: "Tidak terautentikasi." }, 401);
	let id = url.searchParams.get("id") || "";
	if (!id) {
		const body = await request.json().catch(() => ({}));
		id = String(body.id || "").trim();
	}
	if (!id) return json({ error: "ID acara wajib diisi." }, 400);
	const { error } = await session.client.from("events").delete().eq("id", id);
	if (error) return json({ error: error.message }, 400);
	return json({ ok: true });
};
// \0virtual:astro:page:src/pages/api/admin/events@_@ts
var page = () => events_exports;
export { page };
