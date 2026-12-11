import { t as __exportAll } from "./rolldown-runtime_D3KUYPsf.mjs";
import { d as maybeRenderHead, g as addAttribute, i as Fragment, r as renderComponent, u as renderTemplate } from "./server_Dzrzna7z.mjs";
import { t as createComponent } from "./style_Cozy6h8D.mjs";
import "./compiler_BL7nQxXr.mjs";
import { i as $$BaseLayout, r as getMedia, t as getEvents } from "./queries_BFt5QAPg.mjs";
// src/pages/galeri.astro
var galeri_exports = /* @__PURE__ */ __exportAll({
	default: () => $$Galeri,
	file: () => $$file,
	url: () => $$url
});
var $$Galeri = createComponent(async ($$result, $$props, $$slots) => {
	const [events, allMedia] = await Promise.all([getEvents(), getMedia()]);
	const mediaByEvent = /* @__PURE__ */ new Map();
	for (const item of allMedia) {
		const key = item.event_id;
		const list = mediaByEvent.get(key) || [];
		list.push(item);
		mediaByEvent.set(key, list);
	}
	const sections = events.map((ev) => {
		const items = mediaByEvent.get(ev.id) || [];
		const photoCount = items.filter((m) => m.media_type === "image").length;
		const videoCount = items.filter((m) => m.media_type === "video").length;
		const parts = [];
		if (photoCount > 0) parts.push(`${photoCount} foto`);
		if (videoCount > 0) parts.push(`${videoCount} video`);
		const countLabel = parts.length > 0 ? `Dokumentasi ${parts.join(" dan ")}.` : "Belum ada media.";
		const summary = ev.role_description ? `${ev.role_description} ${countLabel}` : countLabel;
		return {
			...ev,
			items,
			summary
		};
	});
	return renderTemplate`${renderComponent($$result, "BaseLayout", $$BaseLayout, {
		"title": "Galeri Lengkap, Erlangga Tirtamadani",
		"description": "Galeri lengkap dokumentasi kegiatan Erlangga Tirtamadani: RECREATION 2026, School of Research 2026, KOMPI CUP 2026, FG KOMPI 2026, dan Seminar Karir 2026.",
		"mainClass": "gallery-page-enter",
		"page": "galeri"
	}, { "default": ($$result) => renderTemplate`${maybeRenderHead($$result)}<section class="section"><div class="container"><div class="section-head"><div><h1>Galeri Lengkap Dokumentasi</h1><p class="lead">Seluruh arsip foto dan rekaman dari lima kegiatan kampus sepanjang 2026.</p></div><a class="btn btn--secondary" href="/">Kembali ke beranda</a></div>${sections.length > 0 ? renderTemplate`${renderComponent($$result, "Fragment", Fragment, {}, { "default": ($$result) => renderTemplate`<div class="pill-group gallery-filter" id="gallery-filter" role="group" aria-label="Filter acara galeri"><button type="button" class="pill-btn is-active" data-event="all" aria-pressed="true">Semua Acara</button>${sections.map((sec) => renderTemplate`<button type="button" class="pill-btn"${addAttribute(sec.slug, "data-event")} aria-pressed="false">${sec.title}</button>`)}</div>${sections.map((sec, secIdx) => renderTemplate`<section class="gallery-section"${addAttribute(sec.slug, "data-event-section")}><div class="album-meta"><h2>${sec.title}</h2><p>${sec.summary}</p></div><div class="gallery-grid">${sec.items.map((item, itemIdx) => item.media_type === "video" ? renderTemplate`<figure class="video-card"><video controls preload="metadata" playsinline${addAttribute(item.poster_url || void 0, "poster")}><source${addAttribute(item.url, "src")} type="video/mp4"></video><figcaption>${item.caption || `${sec.title}, rekaman kegiatan.`}</figcaption></figure>` : renderTemplate`<button type="button" class="photo-card"${addAttribute(item.url, "data-full")}${addAttribute(item.caption || sec.title, "data-caption")}><img${addAttribute(item.url, "src")}${addAttribute(item.caption || sec.title, "alt")}${addAttribute(item.width || 800, "width")}${addAttribute(item.height || 533, "height")}${addAttribute(secIdx === 0 && itemIdx === 0 ? "high" : void 0, "fetchpriority")}${addAttribute(secIdx === 0 && itemIdx === 0 ? void 0 : "lazy", "loading")}></button>`)}</div></section>`)}` })}` : renderTemplate`<div class="well grained"><p class="lead">Belum ada dokumentasi acara yang dimuat. Jalankan migrasi Supabase atau periksa konfigurasi environment.</p></div>`}</div></section>` })}`;
}, "C:/Users/ASUS V16/Desktop/IMPORTANT/porto-astro/src/pages/galeri.astro", void 0);
var $$file = "C:/Users/ASUS V16/Desktop/IMPORTANT/porto-astro/src/pages/galeri.astro";
var $$url = "/galeri";
// \0virtual:astro:page:src/pages/galeri@_@astro
var page = () => galeri_exports;
export { page };
