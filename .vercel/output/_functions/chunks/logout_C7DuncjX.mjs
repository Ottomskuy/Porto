import { t as __exportAll } from "./rolldown-runtime_D3KUYPsf.mjs";
import { n as REFRESH_COOKIE, t as ACCESS_COOKIE } from "./supabase_tsIG3bZx.mjs";
// src/pages/api/auth/logout.ts
var logout_exports = /* @__PURE__ */ __exportAll({
	POST: () => POST,
	prerender: () => false
});
var POST = async ({ cookies }) => {
	cookies.delete(ACCESS_COOKIE, { path: "/" });
	cookies.delete(REFRESH_COOKIE, { path: "/" });
	return new Response(JSON.stringify({ ok: true }), {
		status: 200,
		headers: { "Content-Type": "application/json" }
	});
};
// \0virtual:astro:page:src/pages/api/auth/logout@_@ts
var page = () => logout_exports;
export { page };
