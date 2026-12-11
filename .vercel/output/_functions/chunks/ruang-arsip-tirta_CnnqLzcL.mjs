import { t as __exportAll } from "./rolldown-runtime_D3KUYPsf.mjs";
import { d as maybeRenderHead, f as renderHead, g as addAttribute, r as renderComponent, s as renderSlot, u as renderTemplate } from "./server_Dzrzna7z.mjs";
import { t as createAstro } from "./compiler_BL7nQxXr.mjs";
import { t as createComponent } from "./style_Cozy6h8D.mjs";
import { r as getAdminSession } from "./supabase_BSN5wp0g.mjs";
// src/layouts/AdminLayout.astro
createAstro("https://astro.build");
var $$AdminLayout = createComponent(($$result, $$props, $$slots) => {
	const Astro = $$result.createAstro($$props, $$slots);
	Astro.self = $$AdminLayout;
	const { title = "Ruang Arsip · Admin", authenticated = false } = Astro.props;
	return renderTemplate`<html lang="id"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"><meta name="robots" content="noindex, nofollow"><title>${title}</title><link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link href="https://fonts.googleapis.com/css2?family=Young+Serif&family=Instrument+Sans:ital,wght@0,400;0,500;0,600;1,400&display=swap" rel="stylesheet"><script>
		(() => {
			const m = localStorage.getItem('porto-mode');
			if (m === 'light' || m === 'dark') document.documentElement.dataset.mode = m;
		})();
	<\/script>${renderHead($$result)}</head><body data-page="admin"><a class="skip" href="#main">Lewati ke konten</a><header class="site-nav"><div class="container site-nav__inner"><span class="site-nav__brand">Ruang Arsip</span><div class="admin-header__actions"><button type="button" class="pill-btn mode-toggle" id="admin-mode-toggle" aria-pressed="false" aria-label="Ganti ke mode terang"><span class="visually-hidden" data-admin-mode-label>Mode Terang</span><span class="mode-toggle__icons" aria-hidden="true"><svg class="mode-toggle__moon" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path></svg><svg class="mode-toggle__sun" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"></circle><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"></path></svg></span></button>${authenticated && renderTemplate`<button type="button" class="pill-btn admin-logout-btn" id="admin-logout-btn">Keluar</button>`}</div></div></header><main id="main" class="admin-main">${renderSlot($$result, $$slots["default"])}</main><script>
		(() => {
			const toggle = document.getElementById('admin-mode-toggle');
			const label = toggle?.querySelector('[data-admin-mode-label]');
			function sync() {
				if (!toggle) return;
				const isLight = document.documentElement.dataset.mode === 'light';
				const text = isLight ? 'Mode Gelap' : 'Mode Terang';
				if (label) label.textContent = text;
				toggle.setAttribute('aria-pressed', String(isLight));
				toggle.setAttribute('aria-label', isLight ? 'Ganti ke mode gelap' : 'Ganti ke mode terang');
			}
			sync();
			let timer;
			toggle?.addEventListener('click', () => {
				clearTimeout(timer);
				const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
				if (!reduced) document.documentElement.classList.add('theme-transition');
				const next = document.documentElement.dataset.mode === 'light' ? 'dark' : 'light';
				document.documentElement.dataset.mode = next;
				localStorage.setItem('porto-mode', next);
				sync();
				if (!reduced) {
					timer = setTimeout(() => document.documentElement.classList.remove('theme-transition'), 350);
				}
			});
		})();
	<\/script></body></html>`;
}, "C:/Users/ASUS V16/Desktop/IMPORTANT/porto-astro/src/layouts/AdminLayout.astro", void 0);
// src/pages/ruang-arsip-tirta.astro
var ruang_arsip_tirta_exports = /* @__PURE__ */ __exportAll({
	default: () => $$RuangArsipTirta,
	file: () => $$file,
	prerender: () => false,
	url: () => $$url
});
createAstro("https://astro.build");
var $$RuangArsipTirta = createComponent(async ($$result, $$props, $$slots) => {
	const Astro = $$result.createAstro($$props, $$slots);
	Astro.self = $$RuangArsipTirta;
	const session = await getAdminSession(Astro.cookies);
	const isAuthenticated = Boolean(session?.client);
	let events = [];
	let mediaList = [];
	if (session?.client) {
		const [evRes, mediaRes] = await Promise.all([session.client.from("events").select("id, slug, title, role_description, sort_order").order("sort_order", { ascending: true }), session.client.from("media").select("id, event_id, media_type, url, poster_url, caption, width, height, is_highlight, sort_order, events(slug, title)").order("sort_order", { ascending: true })]);
		events = evRes.data || [];
		mediaList = mediaRes.data || [];
	}
	const mediaByEvent = /* @__PURE__ */ new Map();
	for (const item of mediaList) {
		const list = mediaByEvent.get(item.event_id) || [];
		list.push(item);
		mediaByEvent.set(item.event_id, list);
	}
	return renderTemplate`${renderComponent($$result, "AdminLayout", $$AdminLayout, {
		"title": isAuthenticated ? "Ruang Arsip · Kelola" : "Ruang Arsip · Masuk",
		"authenticated": isAuthenticated
	}, { "default": async ($$result) => renderTemplate`${maybeRenderHead($$result)}<div class="container">${!isAuthenticated ? renderTemplate`<div class="admin-login-wrap"><div class="well grained admin-card"><div><h1>Ruang Arsip</h1><p class="lead">Masuk untuk mengelola acara dan dokumentasi.</p></div><form class="admin-form" id="admin-login-form"><div class="admin-field"><label for="login-email">Email</label><input class="admin-input" id="login-email" name="email" type="email" autocomplete="email" required></div><div class="admin-field"><label for="login-password">Kata sandi</label><input class="admin-input" id="login-password" name="password" type="password" autocomplete="current-password" required></div><p class="admin-status" id="login-status" role="status" aria-live="polite"></p><button type="submit" class="btn btn--primary" id="login-submit">Masuk</button></form></div></div>` : renderTemplate`<div class="admin-stack"><section class="well grained admin-card"><div><h1>Kelola Acara</h1><p class="lead">Tambah, ubah, atau hapus daftar kegiatan.</p></div><form class="admin-form" id="event-form"><input type="hidden" id="event-id" value=""><div class="admin-grid-2"><div class="admin-field"><label for="event-title">Judul acara</label><input class="admin-input" id="event-title" required placeholder="RECREATION 2026"></div><div class="admin-field"><label for="event-slug">Slug</label><input class="admin-input" id="event-slug" required placeholder="recreation"></div></div><div class="admin-grid-2"><div class="admin-field"><label for="event-role">Peran</label><input class="admin-input" id="event-role" placeholder="Peran: Master of Ceremony (MC)."></div><div class="admin-field"><label for="event-category">Kategori</label><select class="admin-select" id="event-category"><option value="kampus">Kampus</option><option value="sma">SMA</option></select></div></div><div class="admin-grid-2"><div class="admin-field"><label for="event-year">Tahun</label><input class="admin-input" id="event-year" type="number" value="2026"></div><div class="admin-field"><label for="event-sort">Urutan</label><input class="admin-input" id="event-sort" type="number"${addAttribute(events.length + 1, "value")}></div></div><div class="admin-field"><label for="event-summary">Ringkasan (opsional)</label><textarea class="admin-textarea" id="event-summary" placeholder="Catatan singkat acara"></textarea></div><p class="admin-status" id="event-status" role="status" aria-live="polite"></p><div class="admin-row-actions"><button type="submit" class="btn btn--primary" id="event-submit">Simpan acara</button><button type="button" class="btn btn--secondary" id="event-reset" hidden>Batal edit</button></div></form><div class="admin-events-list" id="events-list">${events.map((ev) => renderTemplate`<div class="admin-event-row"${addAttribute(ev.id, "data-event-id")}><div class="admin-event-info"><strong>${ev.title}</strong><span>/${ev.slug} · urutan ${ev.sort_order}</span></div><div class="admin-row-actions"><button type="button" class="pill-btn js-edit-event"${addAttribute(ev.id, "data-id")}${addAttribute(ev.title, "data-title")}${addAttribute(ev.slug, "data-slug")}${addAttribute(ev.role_description || "", "data-role")}${addAttribute(ev.sort_order, "data-sort")}>Edit</button><button type="button" class="pill-btn admin-btn-danger js-delete-event"${addAttribute(ev.id, "data-id")}${addAttribute(ev.title, "data-title")}>Hapus</button></div></div>`)}</div></section><section class="well grained admin-card"><div><h2>Upload Foto & Video</h2><p class="lead">Gambar otomatis dikonversi ke WebP (maks. 1600px, kualitas 0.82) sebelum dikirim.</p></div><form class="admin-form" id="upload-form"><div class="admin-grid-2"><div class="admin-field"><label for="upload-event">Pilih acara</label><select class="admin-select" id="upload-event" required>${events.map((ev) => renderTemplate`<option${addAttribute(ev.id, "value")}>${ev.title}</option>`)}</select></div><div class="admin-field"><label for="upload-caption">Keterangan (caption)</label><input class="admin-input" id="upload-caption" placeholder="RECREATION 2026, sesi acara"></div></div><div class="admin-field"><label for="upload-files">Pilih file (foto atau video MP4)</label><input class="admin-input" id="upload-files" type="file" accept="image/*,video/mp4" multiple required></div><label class="admin-checkbox"><input type="checkbox" id="upload-highlight"><span>Tampilkan di Sorotan Beranda</span></label><p class="admin-status" id="upload-status" role="status" aria-live="polite"></p><button type="submit" class="btn btn--primary" id="upload-submit">Unggah media</button></form></section><section class="well grained admin-card"><div><h2>Daftar Media per Acara</h2><p class="lead">Kelola sorotan beranda dan hapus media yang tidak diperlukan.</p></div><div class="admin-media-groups">${events.map((ev) => {
		const items = mediaByEvent.get(ev.id) || [];
		return renderTemplate`<div><h3>${ev.title} (${items.length})</h3>${items.length > 0 ? renderTemplate`<div class="admin-media-grid">${items.map((item) => renderTemplate`<div class="admin-media-item"${addAttribute(item.id, "data-media-id")}>${item.media_type === "video" ? renderTemplate`<video class="admin-media-thumb" controls preload="metadata"${addAttribute(item.poster_url || void 0, "poster")}><source${addAttribute(item.url, "src")} type="video/mp4"></video>` : renderTemplate`<img class="admin-media-thumb"${addAttribute(item.url, "src")}${addAttribute(item.caption || ev.title, "alt")} loading="lazy">`}<p class="admin-media-caption">${item.caption || "Tanpa keterangan"}</p><div class="admin-media-actions">${item.media_type === "image" && renderTemplate`<button type="button"${addAttribute([
			"pill-btn",
			"js-toggle-highlight",
			{ "is-active": item.is_highlight }
		], "class:list")}${addAttribute(item.id, "data-id")}${addAttribute(String(item.is_highlight), "data-highlight")}>${item.is_highlight ? "Sorotan Aktif" : "Jadikan Sorotan"}</button>`}<button type="button" class="pill-btn admin-btn-danger js-delete-media"${addAttribute(item.id, "data-id")}>Hapus</button></div></div>`)}</div>` : renderTemplate`<p class="lead">Belum ada media untuk acara ini.</p>`}</div>`;
	})}</div></section></div>`}</div>${!isAuthenticated ? renderTemplate`<script>
			(() => {
				const form = document.getElementById('admin-login-form');
				const status = document.getElementById('login-status');
				const submit = document.getElementById('login-submit');
				form?.addEventListener('submit', async (e) => {
					e.preventDefault();
					if (!submit || !status) return;
					submit.disabled = true;
					status.dataset.error = 'false';
					status.textContent = 'Memeriksa akun...';
					const email = document.getElementById('login-email')?.value || '';
					const password = document.getElementById('login-password')?.value || '';
					try {
						const res = await fetch('/api/auth/login', {
							method: 'POST',
							headers: { 'Content-Type': 'application/json' },
							body: JSON.stringify({ email, password }),
						});
						const data = await res.json().catch(() => ({}));
						if (!res.ok) {
							status.dataset.error = 'true';
							status.textContent = data.error || 'Gagal masuk.';
							submit.disabled = false;
							return;
						}
						window.location.reload();
					} catch {
						status.dataset.error = 'true';
						status.textContent = 'Koneksi gagal. Coba lagi.';
						submit.disabled = false;
					}
				});
			})();
		<\/script>` : renderTemplate`<script>
			(() => {
				const logoutBtn = document.getElementById('admin-logout-btn');
				logoutBtn?.addEventListener('click', async () => {
					await fetch('/api/auth/logout', { method: 'POST' });
					window.location.reload();
				});

				const eventForm = document.getElementById('event-form');
				const eventIdInput = document.getElementById('event-id');
				const eventTitleInput = document.getElementById('event-title');
				const eventSlugInput = document.getElementById('event-slug');
				const eventRoleInput = document.getElementById('event-role');
				const eventSortInput = document.getElementById('event-sort');
				const eventStatus = document.getElementById('event-status');
				const eventReset = document.getElementById('event-reset');

				const toSlug = (v) =>
					v
						.toLowerCase()
						.trim()
						.replace(/[^a-z0-9\\s-]/g, '')
						.replace(/\\s+/g, '-')
						.replace(/-+/g, '-');

				eventTitleInput?.addEventListener('input', () => {
					if (!eventIdInput?.value && eventSlugInput) {
						eventSlugInput.value = toSlug(eventTitleInput.value);
					}
				});

				eventReset?.addEventListener('click', () => {
					if (eventIdInput) eventIdInput.value = '';
					eventForm?.reset();
					eventReset.hidden = true;
				});

				document.querySelectorAll('.js-edit-event').forEach((btn) => {
					btn.addEventListener('click', () => {
						if (eventIdInput) eventIdInput.value = btn.dataset.id || '';
						if (eventTitleInput) eventTitleInput.value = btn.dataset.title || '';
						if (eventSlugInput) eventSlugInput.value = btn.dataset.slug || '';
						if (eventRoleInput) eventRoleInput.value = btn.dataset.role || '';
						if (eventSortInput) eventSortInput.value = btn.dataset.sort || '0';
						if (eventReset) eventReset.hidden = false;
						eventTitleInput?.focus();
					});
				});

				eventForm?.addEventListener('submit', async (e) => {
					e.preventDefault();
					const id = eventIdInput?.value || '';
					const payload = {
						id: id || undefined,
						title: eventTitleInput?.value || '',
						slug: eventSlugInput?.value || '',
						role_description: eventRoleInput?.value || '',
						category: document.getElementById('event-category')?.value || 'kampus',
						year: document.getElementById('event-year')?.value || '',
						sort_order: Number(eventSortInput?.value || 0),
						summary: document.getElementById('event-summary')?.value || '',
					};
					if (eventStatus) {
						eventStatus.dataset.error = 'false';
						eventStatus.textContent = 'Menyimpan acara...';
					}
					const res = await fetch('/api/admin/events', {
						method: id ? 'PATCH' : 'POST',
						headers: { 'Content-Type': 'application/json' },
						body: JSON.stringify(payload),
					});
					const data = await res.json().catch(() => ({}));
					if (!res.ok) {
						if (eventStatus) {
							eventStatus.dataset.error = 'true';
							eventStatus.textContent = data.error || 'Gagal menyimpan acara.';
						}
						return;
					}
					window.location.reload();
				});

				document.querySelectorAll('.js-delete-event').forEach((btn) => {
					btn.addEventListener('click', async () => {
						const title = btn.dataset.title || 'acara ini';
						if (!window.confirm(\`Hapus \${title}?\`)) return;
						const res = await fetch('/api/admin/events', {
							method: 'DELETE',
							headers: { 'Content-Type': 'application/json' },
							body: JSON.stringify({ id: btn.dataset.id }),
						});
						if (res.ok) window.location.reload();
					});
				});

				async function compressToWebP(file) {
					const bitmap = await createImageBitmap(file);
					const maxWidth = 1600;
					const scale = bitmap.width > maxWidth ? maxWidth / bitmap.width : 1;
					const width = Math.round(bitmap.width * scale);
					const height = Math.round(bitmap.height * scale);
					const canvas = document.createElement('canvas');
					canvas.width = width;
					canvas.height = height;
					const ctx = canvas.getContext('2d');
					ctx.drawImage(bitmap, 0, 0, width, height);
					bitmap.close();
					const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/webp', 0.82));
					const baseName = file.name.replace(/\\.[^.]+$/, '');
					return {
						file: new File([blob], \`\${baseName}.webp\`, { type: 'image/webp' }),
						width,
						height,
					};
				}

				const uploadForm = document.getElementById('upload-form');
				const uploadStatus = document.getElementById('upload-status');
				const uploadSubmit = document.getElementById('upload-submit');

				uploadForm?.addEventListener('submit', async (e) => {
					e.preventDefault();
					const files = Array.from(document.getElementById('upload-files')?.files || []);
					const eventId = document.getElementById('upload-event')?.value || '';
					const caption = document.getElementById('upload-caption')?.value || '';
					const isHighlight = Boolean(document.getElementById('upload-highlight')?.checked);
					if (!files.length || !eventId) return;

					if (uploadSubmit) uploadSubmit.disabled = true;
					for (let i = 0; i < files.length; i++) {
						const raw = files[i];
						if (uploadStatus) {
							uploadStatus.dataset.error = 'false';
							uploadStatus.textContent = \`Mengunggah \${i + 1} dari \${files.length}...\`;
						}
						const fd = new FormData();
						fd.append('event_id', eventId);
						fd.append('caption', caption);
						fd.append('is_highlight', String(isHighlight));
						if (raw.type.startsWith('image/')) {
							const compressed = await compressToWebP(raw);
							fd.append('file', compressed.file);
							fd.append('width', String(compressed.width));
							fd.append('height', String(compressed.height));
						} else {
							fd.append('file', raw);
						}

						const res = await fetch('/api/admin/media', { method: 'POST', body: fd });
						if (!res.ok) {
							const err = await res.json().catch(() => ({}));
							if (uploadStatus) {
								uploadStatus.dataset.error = 'true';
								uploadStatus.textContent = err.error || 'Gagal mengunggah media.';
							}
							if (uploadSubmit) uploadSubmit.disabled = false;
							return;
						}
					}
					window.location.reload();
				});

				document.querySelectorAll('.js-toggle-highlight').forEach((btn) => {
					btn.addEventListener('click', async () => {
						const next = btn.dataset.highlight !== 'true';
						const res = await fetch('/api/admin/media', {
							method: 'PATCH',
							headers: { 'Content-Type': 'application/json' },
							body: JSON.stringify({ id: btn.dataset.id, is_highlight: next }),
						});
						if (res.ok) window.location.reload();
					});
				});

				document.querySelectorAll('.js-delete-media').forEach((btn) => {
					btn.addEventListener('click', async () => {
						if (!window.confirm('Hapus media ini dari penyimpanan?')) return;
						const res = await fetch('/api/admin/media', {
							method: 'DELETE',
							headers: { 'Content-Type': 'application/json' },
							body: JSON.stringify({ id: btn.dataset.id }),
						});
						if (res.ok) window.location.reload();
					});
				});
			})();
		<\/script>`}` })}`;
}, "C:/Users/ASUS V16/Desktop/IMPORTANT/porto-astro/src/pages/ruang-arsip-tirta.astro", void 0);
var $$file = "C:/Users/ASUS V16/Desktop/IMPORTANT/porto-astro/src/pages/ruang-arsip-tirta.astro";
var $$url = "/ruang-arsip-tirta";
// \0virtual:astro:page:src/pages/ruang-arsip-tirta@_@astro
var page = () => ruang_arsip_tirta_exports;
export { page };
