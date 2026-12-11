import { t as __exportAll } from "./rolldown-runtime_D3KUYPsf.mjs";
import { d as maybeRenderHead, g as addAttribute, r as renderComponent, u as renderTemplate } from "./server_Dzrzna7z.mjs";
import { t as createComponent } from "./style_Cozy6h8D.mjs";
import "./compiler_BL7nQxXr.mjs";
import { i as $$BaseLayout, n as getHighlightMedia } from "./queries_BFt5QAPg.mjs";
// src/pages/index.astro
var pages_exports = /* @__PURE__ */ __exportAll({
	default: () => $$Index,
	file: () => $$file,
	url: () => ""
});
var $$Index = createComponent(async ($$result, $$props, $$slots) => {
	const dbHighlights = await getHighlightMedia();
	const highlights = dbHighlights.length > 0 ? dbHighlights.map((item) => ({
		url: item.url,
		caption: item.caption || item.events?.title || "Dokumentasi kegiatan",
		alt: item.caption || item.events?.title || "Dokumentasi kegiatan",
		width: item.width || 800,
		height: item.height || 533
	})) : [
		{
			url: "/foto/RECREATION%202026/IMG_2561.webp",
			caption: "RECREATION 2026, Master of Ceremony",
			alt: "Erlangga sebagai MC di RECREATION 2026",
			width: 800,
			height: 533
		},
		{
			url: "/foto/School%20of%20Research%202026/DSC03147.webp",
			caption: "School of Research 2026, Ketua Pelaksana",
			alt: "Erlangga mengenakan PDH Teknik Komputer di School of Research 2026",
			width: 533,
			height: 800
		},
		{
			url: "/foto/kompi/KOMPI%20CUP/DSC_0002.webp",
			caption: "KOMPI CUP 2026, MC di lapangan",
			alt: "Erlangga memegang mic sebagai MC di KOMPI CUP 2026",
			width: 533,
			height: 800
		},
		{
			url: "/foto/FG%20KOMPI%2026/DSC_0166.webp",
			caption: "FG KOMPI 2026, Master of Ceremony",
			alt: "Erlangga pada kegiatan FG KOMPI 2026",
			width: 800,
			height: 533
		},
		{
			url: "/foto/Seminar%20Karir/Seminar%20karier_001.webp",
			caption: "Seminar Karir 2026, Master of Ceremony",
			alt: "Erlangga memandu Seminar Karir 2026",
			width: 800,
			height: 615
		},
		{
			url: "/foto/School%20of%20Research%202026/DSC03514.webp",
			caption: "School of Research 2026, diskusi peserta",
			alt: "Dokumentasi peserta School of Research 2026",
			width: 800,
			height: 533
		}
	];
	return renderTemplate`${renderComponent($$result, "BaseLayout", $$BaseLayout, {
		"title": "Arsip Kegiatan, Erlangga Tirtamadani",
		"description": "Arsip dokumentasi kegiatan Erlangga Tirtamadani: kepanitiaan, MC, musik, organisasi, dan perjalanan akademik dari Pati hingga Universitas Diponegoro.",
		"page": "home"
	}, { "default": ($$result) => renderTemplate`${maybeRenderHead($$result)}<section class="hero" id="top"><img class="hero__bg" src="/foto/RECREATION%202026/IMG_2561.webp" alt="Erlangga Tirtamadani bertugas sebagai Master of Ceremony di RECREATION 2026" width="1600" height="1067" fetchpriority="high"><div class="hero__scrim" aria-hidden="true"></div><div class="container hero__inner"><div class="hero__copy"><h1 class="hero__title">Dokumentasi kegiatan dan perjalanan.</h1><p class="lead hero__lead">Catatan peran MC, kepanitiaan Teknik Komputer Undip, musik, dan organisasi sejak 2022.</p><div class="hero__actions"><a class="btn btn--primary" href="#dokumentasi">Lihat dokumentasi</a><a class="btn btn--secondary" href="#linimasa">Baca linimasa</a></div></div></div></section><section class="section" id="linimasa"><div class="container"><div class="section-head"><div><h2>Linimasa Kegiatan</h2><p class="lead">Rangkuman peran dan aktivitas dari masa SMA hingga perkuliahan di Semarang.</p></div><div class="pill-group" role="group" aria-label="Filter linimasa"><button type="button" class="pill-btn is-active" data-filter="all" aria-pressed="true">Semua</button><button type="button" class="pill-btn" data-filter="kampus" aria-pressed="false">Kampus 2026</button><button type="button" class="pill-btn" data-filter="sma" aria-pressed="false">SMA 2022 sampai 2025</button></div></div><div class="well grained log-well"><div class="log-list"><article class="log-row" data-era="kampus"><span class="log-row__year">2026</span><div class="log-row__main"><h3>Seminar Karir 2026</h3><p>Bertugas sebagai Master of Ceremony (MC) memandu rangkaian acara seminar karier.</p></div><span class="log-row__tag">MC</span></article><article class="log-row" data-era="kampus"><span class="log-row__year">2026</span><div class="log-row__main"><h3>School of Research 2026</h3><p>Memimpin jalannya kepanitiaan sebagai Ketua Pelaksana kegiatan riset mahasiswa.</p></div><span class="log-row__tag">Ketua Pelaksana</span></article><article class="log-row" data-era="kampus"><span class="log-row__year">2026</span><div class="log-row__main"><h3>RECREATION 2026</h3><p>Bertugas sebagai Master of Ceremony (MC) pada acara bertema Past Vision, Future Innovation.</p></div><span class="log-row__tag">MC</span></article><article class="log-row" data-era="kampus"><span class="log-row__year">2026</span><div class="log-row__main"><h3>KOMPI CUP 2026</h3><p>Staf Muda Divisi Acara himpunan sekaligus memandu jalannya kegiatan sebagai MC di lapangan.</p></div><span class="log-row__tag">Divisi Acara dan MC</span></article><article class="log-row" data-era="kampus"><span class="log-row__year">2026</span><div class="log-row__main"><h3>FG KOMPI 2026</h3><p>Memandu rangkaian acara FG KOMPI 2026 sebagai Master of Ceremony (MC).</p></div><span class="log-row__tag">MC</span></article><article class="log-row" data-era="sma"><span class="log-row__year">2022 sampai 2024</span><div class="log-row__main"><h3>Musik Castra Jayecwara</h3><p>Ketua Ekstrakurikuler Musik (2023 sampai 2024) dan personel inti band sebagai drummer serta gitaris di Srawung Fest, Smansaday, Bulan Bahasa, dan Wisuda.</p></div><span class="log-row__tag">Musik</span></article><article class="log-row" data-era="sma"><span class="log-row__year">2022 sampai 2025</span><div class="log-row__main"><h3>Rohis Al-Izzah, MPK, dan Lomba ITB</h3><p>Ketua Departemen Kesenian Rebana Rohis Al-Izzah, Anggota Bidang Aspirasi MPK SMAN 1 Pati, dan Juara 3 Geology Student Competition ITB 2024.</p></div><span class="log-row__tag">Organisasi</span></article></div></div></div></section><section class="section" id="dokumentasi"><div class="container"><div class="section-head"><div><h2>Sorotan Dokumentasi</h2><p class="lead">Pilihan foto dari lima kegiatan. Seluruh arsip ada di galeri lengkap.</p></div><a class="btn btn--primary" href="/galeri">Buka galeri lengkap</a></div><div class="featured-grid">${highlights.map((item) => renderTemplate`<button type="button" class="photo-card"${addAttribute(item.url, "data-full")}${addAttribute(item.caption, "data-caption")}><img${addAttribute(item.url, "src")}${addAttribute(item.alt, "alt")}${addAttribute(item.width, "width")}${addAttribute(item.height, "height")} loading="lazy"></button>`)}</div></div></section><section class="section" id="tentang"><div class="container about-grid"><div class="well grained about-card"><h2>Pendidikan dan Prestasi</h2><dl class="plain-dl"><div class="plain-dl__row"><dt>2025 sampai sekarang</dt><dd>Universitas Diponegoro, Teknik Komputer</dd></div><div class="plain-dl__row"><dt>2022 sampai 2024</dt><dd>SMAN 1 Pati. Eligible 45, yaitu peringkat 45 besar paralel untuk jalur SNBP (rata-rata&nbsp;92,8/100)</dd></div><div class="plain-dl__row"><dt>2014 sampai 2019</dt><dd>Kursus Musik Staccato Pati (drum dan gitar)</dd></div><div class="plain-dl__row"><dt>2024</dt><dd>Juara 3 Geology Student Competition ITB, Essay dan Infografik</dd></div></dl></div><div class="well grained about-card" id="kontak"><h2>Kontak</h2><p class="lead">Pati dan Semarang. Terbuka untuk dokumentasi acara, panggung MC, musik, dan pengembangan web.</p><dl class="plain-dl"><div class="plain-dl__row"><dt>Telepon</dt><dd class="copy-row"><a href="tel:085184828534">085184828534</a><button type="button" class="copy-btn" data-copy="085184828534">Salin</button></dd></div><div class="plain-dl__row"><dt>Instagram</dt><dd><a href="https://instagram.com/eng____t" target="_blank" rel="noopener noreferrer">@eng____t</a></dd></div><div class="plain-dl__row"><dt>Email</dt><dd class="copy-row"><a href="mailto:erlanggamintok123@gmail.com">erlanggamintok123@gmail.com</a><button type="button" class="copy-btn" data-copy="erlanggamintok123@gmail.com">Salin</button></dd></div></dl></div></div></section>` })}`;
}, "C:/Users/ASUS V16/Desktop/IMPORTANT/porto-astro/src/pages/index.astro", void 0);
var $$file = "C:/Users/ASUS V16/Desktop/IMPORTANT/porto-astro/src/pages/index.astro";
// \0virtual:astro:page:src/pages/index@_@astro
var page = () => pages_exports;
export { page };
