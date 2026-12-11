import { f as renderHead, g as addAttribute, i as Fragment, p as createRenderInstruction, r as renderComponent, s as renderSlot, u as renderTemplate } from "./server_Dzrzna7z.mjs";
import { t as createComponent } from "./style_Cozy6h8D.mjs";
import { t as createAstro } from "./compiler_BL7nQxXr.mjs";
import { i as supabase } from "./supabase_BSN5wp0g.mjs";
// node_modules/@astrojs/runtime/dist/internal/server/render/script.js
/**
* Relies on the `renderScript: true` compiler option
* @experimental
*/
async function renderScript(result, id) {
	const inlined = result.inlinedScripts.get(id);
	let content = "";
	if (inlined != null) {
		if (inlined) content = `<script type="module">${inlined}<\/script>`;
	} else {
		const resolved = await result.resolve(id);
		content = `<script type="module" src="${result.userAssetsBase ? (result.base === "/" ? "" : result.base) + result.userAssetsBase : ""}${resolved}"><\/script>`;
	}
	return createRenderInstruction({
		type: "script",
		id,
		content
	});
}
// src/layouts/BaseLayout.astro
createAstro("https://astro.build");
var $$BaseLayout = createComponent(($$result, $$props, $$slots) => {
	const Astro = $$result.createAstro($$props, $$slots);
	Astro.self = $$BaseLayout;
	const { title, description, mainClass, page = "home" } = Astro.props;
	const isHome = page === "home";
	const isGaleri = page === "galeri";
	return renderTemplate`<html lang="id"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"><meta name="description"${addAttribute(description, "content")}><title>${title}</title><link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link href="https://fonts.googleapis.com/css2?family=Young+Serif&family=Instrument+Sans:ital,wght@0,400;0,500;0,600;1,400&display=swap" rel="stylesheet"><script>
		(() => {
			const m = localStorage.getItem('porto-mode');
			if (m === 'light' || m === 'dark') document.documentElement.dataset.mode = m;
		})();
	<\/script>${renderHead($$result)}</head><body${addAttribute(page, "data-page")}><a class="skip" href="#main">Lewati ke konten</a><div class="spine" aria-hidden="true"></div><div class="visually-hidden" id="live-status" role="status" aria-live="polite" aria-atomic="true"></div><header class="site-nav"><div class="container site-nav__inner"><a class="site-nav__brand" href="/">Erlangga Tirtamadani</a><nav class="site-nav__links" aria-label="Navigasi utama"><a${addAttribute(["site-nav__icon-link", { "is-active": isHome }], "class:list")} href="/" data-nav="home" data-tooltip="Beranda" aria-label="Beranda"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 10.5L12 3l9 7.5"></path><path d="M5 9.5V20a1 1 0 0 0 1 1h4v-6h4v6h4a1 1 0 0 0 1-1V9.5"></path></svg><span class="site-nav__label">Beranda</span></a><a class="site-nav__icon-link" href="/#linimasa" data-nav="linimasa" data-tooltip="Linimasa" aria-label="Linimasa"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 6h13M8 12h13M8 18h13"></path><circle cx="4" cy="6" r="1"></circle><circle cx="4" cy="12" r="1"></circle><circle cx="4" cy="18" r="1"></circle></svg><span class="site-nav__label">Linimasa</span></a><a${addAttribute(["site-nav__icon-link", { "is-active": isGaleri }], "class:list")} href="/galeri"${addAttribute(isGaleri ? "page" : void 0, "aria-current")} data-nav="galeri" data-tooltip="Galeri Lengkap" aria-label="Galeri Lengkap"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="7" height="7" rx="1.5"></rect><rect x="14" y="3" width="7" height="7" rx="1.5"></rect><rect x="3" y="14" width="7" height="7" rx="1.5"></rect><rect x="14" y="14" width="7" height="7" rx="1.5"></rect></svg><span class="site-nav__label">Galeri</span></a><a class="site-nav__icon-link" href="/#tentang" data-nav="tentang" data-tooltip="Tentang" aria-label="Tentang"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="8" r="4"></circle><path d="M4 20a8 8 0 0 1 16 0"></path></svg><span class="site-nav__label">Tentang</span></a><a class="site-nav__icon-link" href="/#kontak" data-nav="kontak" data-tooltip="Kontak" aria-label="Kontak"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"></rect><path d="M3 7l9 6 9-6"></path></svg><span class="site-nav__label">Kontak</span></a><button type="button" class="pill-btn mode-toggle" id="mode-toggle" aria-pressed="false" aria-label="Ganti ke mode terang" data-tooltip="Mode Terang"><span class="visually-hidden" data-mode-label>Mode Terang</span><span class="mode-toggle__icons" aria-hidden="true"><svg class="mode-toggle__moon" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path></svg><svg class="mode-toggle__sun" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"></circle><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"></path></svg></span></button></nav></div></header><main id="main"${addAttribute(mainClass, "class")}>${renderSlot($$result, $$slots["default"])}</main><footer class="site-footer"><div class="container site-footer__inner"><div class="site-footer__brand"><p class="site-footer__title">Erlangga Tirtamadani</p><p>Arsip dokumentasi kegiatan, musik, dan studi Teknik Komputer Universitas Diponegoro.</p></div><div class="site-footer__cols"><div><p class="site-footer__head">Navigasi</p>${isHome ? renderTemplate`${renderComponent($$result, "Fragment", Fragment, {}, { "default": ($$result) => renderTemplate`<a href="#linimasa">Linimasa</a><a href="#dokumentasi">Album Dokumentasi</a><a href="#tentang">Pendidikan</a>` })}` : renderTemplate`${renderComponent($$result, "Fragment", Fragment, {}, { "default": ($$result) => renderTemplate`<a href="/">Beranda</a><a href="/#linimasa">Linimasa</a><a href="/#tentang">Pendidikan</a>` })}`}</div><div><p class="site-footer__head">Tautan</p><a href="https://instagram.com/eng____t" target="_blank" rel="noopener noreferrer">Instagram</a><a href="mailto:erlanggamintok123@gmail.com">Email</a><a${addAttribute(isHome ? "#top" : "#main", "href")}>Kembali ke atas</a></div></div></div></footer><nav class="mobile-dock" id="mobile-dock" aria-label="Navigasi mobile"><a${addAttribute(["mobile-dock__link", { "is-active": isHome }], "class:list")} href="/" data-dock="home" aria-label="Beranda"><svg class="mobile-dock__icon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 10.5L12 3l9 7.5"></path><path d="M5 9.5V20a1 1 0 0 0 1 1h4v-6h4v6h4a1 1 0 0 0 1-1V9.5"></path></svg><span class="mobile-dock__label">Beranda</span></a><a class="mobile-dock__link" href="/#linimasa" data-dock="linimasa" aria-label="Linimasa"><svg class="mobile-dock__icon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 6h13M8 12h13M8 18h13"></path><circle cx="4" cy="6" r="1"></circle><circle cx="4" cy="12" r="1"></circle><circle cx="4" cy="18" r="1"></circle></svg><span class="mobile-dock__label">Linimasa</span></a><a${addAttribute(["mobile-dock__link", { "is-active": isGaleri }], "class:list")} href="/galeri"${addAttribute(isGaleri ? "page" : void 0, "aria-current")} data-dock="galeri" aria-label="Galeri Lengkap"><svg class="mobile-dock__icon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="7" height="7" rx="1.5"></rect><rect x="14" y="3" width="7" height="7" rx="1.5"></rect><rect x="3" y="14" width="7" height="7" rx="1.5"></rect><rect x="14" y="14" width="7" height="7" rx="1.5"></rect></svg><span class="mobile-dock__label">Galeri</span></a><a class="mobile-dock__link" href="/#tentang" data-dock="tentang" aria-label="Tentang"><svg class="mobile-dock__icon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="8" r="4"></circle><path d="M4 20a8 8 0 0 1 16 0"></path></svg><span class="mobile-dock__label">Tentang</span></a><a class="mobile-dock__link" href="/#kontak" data-dock="kontak" aria-label="Kontak"><svg class="mobile-dock__icon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"></rect><path d="M3 7l9 6 9-6"></path></svg><span class="mobile-dock__label">Kontak</span></a></nav><dialog class="lightbox" id="lightbox" aria-label="Pratinjau foto dokumentasi"><div class="lightbox__inner"><div class="lightbox__bar"><div class="lightbox__nav"><button type="button" class="pill-btn" id="lightbox-prev" aria-label="Foto sebelumnya">Sebelumnya</button><button type="button" class="pill-btn" id="lightbox-next" aria-label="Foto berikutnya">Berikutnya</button></div><button type="button" class="pill-btn lightbox__close" id="lightbox-close">Tutup</button></div><div class="lightbox__media" id="lightbox-media"></div><p class="lightbox__caption" id="lightbox-caption" aria-live="polite" aria-atomic="true"></p></div></dialog>${renderScript($$result, "C:/Users/ASUS V16/Desktop/IMPORTANT/porto-astro/src/layouts/BaseLayout.astro?astro&type=script&index=0&lang.ts")}</body></html>`;
}, "C:/Users/ASUS V16/Desktop/IMPORTANT/porto-astro/src/layouts/BaseLayout.astro", void 0);
// src/lib/queries.ts
async function getEvents() {
	if (!supabase) return [];
	try {
		const { data, error } = await supabase.from("events").select("id, slug, title, role_description, sort_order").order("sort_order", { ascending: true });
		if (error || !data) return [];
		return data;
	} catch {
		return [];
	}
}
async function getMedia() {
	if (!supabase) return [];
	try {
		const { data, error } = await supabase.from("media").select("id, event_id, media_type, url, poster_url, caption, width, height, is_highlight, sort_order, events(slug, title)").order("sort_order", { ascending: true });
		if (error || !data) return [];
		return data;
	} catch {
		return [];
	}
}
async function getHighlightMedia() {
	if (!supabase) return [];
	try {
		const { data, error } = await supabase.from("media").select("id, event_id, media_type, url, poster_url, caption, width, height, is_highlight, sort_order, events(slug, title)").eq("is_highlight", true).eq("media_type", "image").order("sort_order", { ascending: true });
		if (error || !data) return [];
		return data;
	} catch {
		return [];
	}
}
export { $$BaseLayout as i, getHighlightMedia as n, getMedia as r, getEvents as t };
