import { t as __exportAll } from "./rolldown-runtime_D3KUYPsf.mjs";
import { i as supabase, n as REFRESH_COOKIE, t as ACCESS_COOKIE } from "./supabase_tsIG3bZx.mjs";
// src/pages/api/auth/login.ts
var login_exports = /* @__PURE__ */ __exportAll({
	POST: () => POST,
	prerender: () => false
});
var POST = async ({ request, cookies }) => {
	if (!supabase) return new Response(JSON.stringify({ error: "Konfigurasi Supabase belum tersedia." }), {
		status: 500,
		headers: { "Content-Type": "application/json" }
	});
	let email = "";
	let password = "";
	if ((request.headers.get("content-type") || "").includes("application/json")) {
		const body = await request.json().catch(() => ({}));
		email = String(body.email || "").trim();
		password = String(body.password || "");
	} else {
		const form = await request.formData();
		email = String(form.get("email") || "").trim();
		password = String(form.get("password") || "");
	}
	if (!email || !password) return new Response(JSON.stringify({ error: "Email dan kata sandi wajib diisi." }), {
		status: 400,
		headers: { "Content-Type": "application/json" }
	});
	const { data, error } = await supabase.auth.signInWithPassword({
		email,
		password
	});
	if (error || !data.session) return new Response(JSON.stringify({ error: "Email atau kata sandi salah." }), {
		status: 401,
		headers: { "Content-Type": "application/json" }
	});
	const cookieOpts = {
		httpOnly: true,
		sameSite: "lax",
		path: "/",
		secure: true,
		maxAge: 604800
	};
	cookies.set(ACCESS_COOKIE, data.session.access_token, cookieOpts);
	cookies.set(REFRESH_COOKIE, data.session.refresh_token, cookieOpts);
	return new Response(JSON.stringify({ ok: true }), {
		status: 200,
		headers: { "Content-Type": "application/json" }
	});
};
// \0virtual:astro:page:src/pages/api/auth/login@_@ts
var page = () => login_exports;
export { page };
