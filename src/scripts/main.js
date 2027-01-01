document.documentElement.classList.add('js');

const themeToggleButtons = Array.from(document.querySelectorAll('.js-theme-toggle'));
function syncModeButton() {
    if (!themeToggleButtons.length) return;
    const isLight = document.documentElement.dataset.mode === 'light';
    const nextLabel = isLight ? 'Mode Gelap' : 'Mode Terang';
    const ariaText = isLight ? 'Ganti ke mode gelap' : 'Ganti ke mode terang';
    themeToggleButtons.forEach((btn) => {
        const label = btn.querySelector('[data-mode-label]');
        if (label) {
            label.textContent = nextLabel;
        }
        if (btn.hasAttribute('data-tooltip')) {
            btn.dataset.tooltip = nextLabel;
        }
        btn.setAttribute('aria-pressed', String(isLight));
        btn.setAttribute('aria-label', ariaText);
    });
}
syncModeButton();

let themeTransitionTimer;
let activeWipeToken = 0;

function applyTheme(nextMode) {
    document.documentElement.dataset.mode = nextMode;
    localStorage.setItem('porto-mode', nextMode);
    syncModeButton();
}

function clearThemeWipeClasses() {
    document.documentElement.classList.remove(
        'theme-wipe-transition',
        'theme-wipe--to-light',
        'theme-wipe--to-dark'
    );
}

function toggleThemeMode() {
    clearTimeout(themeTransitionTimer);
    const root = document.documentElement;
    const nextMode = root.dataset.mode === 'light' ? 'dark' : 'light';
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (reduced) {
        root.classList.remove('theme-transition');
        clearThemeWipeClasses();
        applyTheme(nextMode);
        return;
    }

    if (typeof document.startViewTransition === 'function') {
        root.classList.remove('theme-transition');
        clearThemeWipeClasses();
        const wipeToken = ++activeWipeToken;
        root.classList.add(
            'theme-wipe-transition',
            nextMode === 'light' ? 'theme-wipe--to-light' : 'theme-wipe--to-dark'
        );
        try {
            const transition = document.startViewTransition(() => {
                applyTheme(nextMode);
            });
            transition.ready?.catch(() => {});
            transition.updateCallbackDone?.catch(() => {});
            transition.finished
                ?.catch(() => {})
                .finally(() => {
                    if (wipeToken === activeWipeToken) {
                        clearThemeWipeClasses();
                    }
                });
        } catch {
            clearThemeWipeClasses();
            applyTheme(nextMode);
        }
        return;
    }

    root.classList.add('theme-transition');
    applyTheme(nextMode);
    themeTransitionTimer = setTimeout(() => {
        root.classList.remove('theme-transition');
    }, 350);
}

themeToggleButtons.forEach((btn) => {
    btn.addEventListener('click', toggleThemeMode);
});

const announcer = document.getElementById('live-status');
let announceTimer;
function announce(message) {
    if (!announcer) return;
    clearTimeout(announceTimer);
    announcer.textContent = '';
    announceTimer = setTimeout(() => {
        announcer.textContent = message;
    }, 60);
}

const store = {
    get(key) {
        try {
            return window.sessionStorage.getItem(key);
        } catch {
            return null;
        }
    },
    set(key, value) {
        try {
            window.sessionStorage.setItem(key, value);
        } catch {
            // Storage can be blocked in private or restricted contexts
        }
    },
};

const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const navigationType = performance.getEntriesByType?.('navigation')?.[0]?.type;
const restoresState = navigationType === 'reload' || navigationType === 'back_forward';

const GALLERY_FILTER_KEY = 'porto-gallery-filter';
const LOG_FILTER_KEY = 'porto-linimasa-filter';
const VIEWED_KEYS_STORAGE = 'porto-viewed-keys';

function trackView(key, label, category) {
    if (!key) return;
    let seen = [];
    const raw = store.get(VIEWED_KEYS_STORAGE);
    if (raw) {
        try {
            const parsed = JSON.parse(raw);
            if (Array.isArray(parsed)) seen = parsed;
        } catch {
            seen = [];
        }
    }
    if (seen.includes(key)) return;
    seen.push(key);
    store.set(VIEWED_KEYS_STORAGE, JSON.stringify(seen));
    try {
        fetch('/api/views', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ key, label: label || key, category: category || 'page' }),
            keepalive: true,
        }).catch(() => {});
    } catch {
        // Ignore network errors for silent analytics
    }
}

if (document.body.dataset.page === 'home') {
    trackView('page:home', 'Beranda', 'page');
} else if (document.body.dataset.page === 'galeri') {
    trackView('page:galeri', 'Galeri Lengkap', 'page');
}

const galleryFilterButtons = Array.from(document.querySelectorAll('#gallery-filter .pill-btn'));
const gallerySections = document.querySelectorAll('[data-event-section]');
const initialAcaraParam =
    document.body.dataset.page === 'galeri'
        ? new URLSearchParams(window.location.search).get('acara')?.trim() || ''
        : '';

function applyGalleryFilter(target, { restore = false, fromQuery = false } = {}) {
    let photos = 0;
    let videos = 0;
    let activeLabel = '';
    galleryFilterButtons.forEach((b) => {
        const active = b.dataset.event === target;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-pressed', String(active));
        if (active) activeLabel = b.textContent.trim();
    });
    gallerySections.forEach((sec) => {
        const show = target === 'all' || sec.dataset.eventSection === target;
        sec.classList.toggle('is-hidden', !show);
        sec.classList.remove('is-entering');
        if (show) {
            photos += sec.querySelectorAll('.photo-card').length;
            videos += sec.querySelectorAll('.video-card').length;
            sec.querySelectorAll('.photo-card, .video-card').forEach((el, idx) => {
                el.style.setProperty('--i', String(idx % 6));
                el.classList.add('is-in');
            });
            if (!restore) {
                requestAnimationFrame(() => {
                    sec.classList.add('is-entering');
                });
            }
        }
    });
    store.set(GALLERY_FILTER_KEY, target);
    if (restore) return;

    if (target && target !== 'all') {
        trackView(`event:${target}`, activeLabel || target, 'event');
    }

    const videoText = videos ? ` dan ${videos} video` : '';
    announce(
        target === 'all'
            ? `Menampilkan ${photos} foto${videoText} dari semua acara`
            : `Menampilkan ${photos} foto${videoText} untuk ${activeLabel}`
    );

    if (fromQuery) return;

    const firstVisible = document.querySelector('[data-event-section]:not(.is-hidden)');
    if (firstVisible && firstVisible.getBoundingClientRect().top < 0) {
        requestAnimationFrame(() => {
            firstVisible.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'start' });
        });
    }
}

galleryFilterButtons.forEach((btn) => {
    btn.addEventListener('click', () => applyGalleryFilter(btn.dataset.event));
});

if (galleryFilterButtons.length) {
    if (initialAcaraParam && galleryFilterButtons.some((b) => b.dataset.event === initialAcaraParam)) {
        applyGalleryFilter(initialAcaraParam, { fromQuery: true });
    } else if (restoresState) {
        const saved = store.get(GALLERY_FILTER_KEY);
        if (saved && saved !== 'all' && galleryFilterButtons.some((b) => b.dataset.event === saved)) {
            applyGalleryFilter(saved, { restore: true });
        }
    }
}

const filterButtons = Array.from(document.querySelectorAll('#linimasa .pill-btn'));
const logRows = document.querySelectorAll('.log-row[data-era]');

function applyLogFilter(filter, { restore = false } = {}) {
    let visibleIndex = 0;
    let activeLabel = '';
    filterButtons.forEach((b) => {
        const active = b.dataset.filter === filter;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-pressed', String(active));
        if (active) activeLabel = b.textContent.trim();
    });
    logRows.forEach((row) => {
        const show = filter === 'all' || row.dataset.era === filter;
        row.classList.toggle('is-hidden', !show);
        row.classList.remove('is-entering');
        if (show) {
            row.style.setProperty('--i', String(visibleIndex++));
            row.classList.add('is-in');
            if (!restore) {
                requestAnimationFrame(() => {
                    row.classList.add('is-entering');
                });
            }
        }
    });
    store.set(LOG_FILTER_KEY, filter);
    if (restore) return;
    announce(
        filter === 'all'
            ? `Menampilkan ${visibleIndex} kegiatan, semua`
            : `Menampilkan ${visibleIndex} kegiatan untuk ${activeLabel}`
    );
}

filterButtons.forEach((btn) => {
    btn.addEventListener('click', () => applyLogFilter(btn.dataset.filter));
});

if (restoresState && filterButtons.length) {
    const saved = store.get(LOG_FILTER_KEY);
    if (saved && saved !== 'all' && filterButtons.some((b) => b.dataset.filter === saved)) {
        applyLogFilter(saved, { restore: true });
    }
}

const firstGalleryCards = document.querySelectorAll('.gallery-page-enter .gallery-section:first-of-type .photo-card');
firstGalleryCards.forEach((card, idx) => {
    card.style.setProperty('--i', String(idx));
});

const revealTargets = Array.from(document.querySelectorAll('.log-row, .photo-card, .video-card, .about-card')).filter(
    (el) => !el.closest('.gallery-page-enter .gallery-section:first-of-type')
);
revealTargets.forEach((el, idx) => {
    el.setAttribute('data-reveal', '');
    el.style.setProperty('--i', String(idx % 6));
});

function revealVisible() {
    revealTargets.forEach((el) => {
        if (!el.classList.contains('is-in') && el.getBoundingClientRect().top < window.innerHeight) {
            el.classList.add('is-in');
        }
    });
}

if (prefersReducedMotion() || !('IntersectionObserver' in window)) {
    revealTargets.forEach((el) => el.classList.add('is-in'));
} else {
    const io = new IntersectionObserver(
        (entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('is-in');
                    io.unobserve(entry.target);
                }
            });
        },
        { rootMargin: '0px 0px -8% 0px' }
    );
    revealTargets.forEach((el) => io.observe(el));
    revealVisible();
    window.addEventListener('load', revealVisible);
}

const lightbox = document.getElementById('lightbox');
const lightboxMedia = document.getElementById('lightbox-media');
const lightboxCaption = document.getElementById('lightbox-caption');
const lightboxClose = document.getElementById('lightbox-close');
const lightboxPrev = document.getElementById('lightbox-prev');
const lightboxNext = document.getElementById('lightbox-next');

let activeAlbumCards = [];
let activePhotoIndex = 0;

function renderLightbox(index) {
    if (!lightboxMedia || !activeAlbumCards.length) return;
    activePhotoIndex = (index + activeAlbumCards.length) % activeAlbumCards.length;
    const card = activeAlbumCards[activePhotoIndex];
    const img = document.createElement('img');
    img.src = card.dataset.full || '';
    img.alt = card.querySelector('img')?.alt || '';
    lightboxMedia.replaceChildren(img);
    if (lightboxCaption) {
        const captionText = (card.dataset.caption || '').trim();
        if (captionText) {
            lightboxCaption.hidden = false;
            lightboxCaption.textContent = `${captionText} (${activePhotoIndex + 1} dari ${activeAlbumCards.length})`;
        } else {
            lightboxCaption.textContent = '';
            lightboxCaption.hidden = true;
        }
    }
}

let promoteSporeCursor = null;

document.querySelectorAll('.photo-card').forEach((card) => {
    card.addEventListener('click', () => {
        if (!lightbox) return;
        const panel = card.closest('.gallery-section, .featured-grid');
        activeAlbumCards = panel ? Array.from(panel.querySelectorAll('.photo-card')) : [card];
        renderLightbox(activeAlbumCards.indexOf(card));
        lightbox.showModal();
        promoteSporeCursor?.(true);
    });
});

if (lightboxPrev) {
    lightboxPrev.addEventListener('click', () => renderLightbox(activePhotoIndex - 1));
}
if (lightboxNext) {
    lightboxNext.addEventListener('click', () => renderLightbox(activePhotoIndex + 1));
}

if (lightboxClose && lightbox) {
    lightboxClose.addEventListener('click', () => lightbox.close());
    lightbox.addEventListener('click', (e) => {
        if (e.target === lightbox) lightbox.close();
    });
    lightbox.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowLeft') renderLightbox(activePhotoIndex - 1);
        if (e.key === 'ArrowRight') renderLightbox(activePhotoIndex + 1);
    });
}

if (lightboxMedia) {
    let touchStartX = 0;
    let touchStartY = 0;
    let isTouchTracking = false;

    lightboxMedia.addEventListener(
        'touchstart',
        (e) => {
            if (!e.touches || e.touches.length !== 1) {
                isTouchTracking = false;
                return;
            }
            touchStartX = e.touches[0].clientX;
            touchStartY = e.touches[0].clientY;
            isTouchTracking = true;
        },
        { passive: true }
    );

    lightboxMedia.addEventListener(
        'touchmove',
        (e) => {
            if (!isTouchTracking || !e.touches || e.touches.length !== 1) return;
            const dx = e.touches[0].clientX - touchStartX;
            const dy = e.touches[0].clientY - touchStartY;
            if (Math.abs(dx) > Math.abs(dy) && Math.abs(dx) > 10) {
                e.preventDefault();
            }
        },
        { passive: false }
    );

    lightboxMedia.addEventListener(
        'touchend',
        (e) => {
            if (!isTouchTracking || !e.changedTouches || !e.changedTouches.length) return;
            isTouchTracking = false;
            const deltaX = e.changedTouches[0].clientX - touchStartX;
            const deltaY = e.changedTouches[0].clientY - touchStartY;
            if (Math.abs(deltaX) > 50 && Math.abs(deltaX) > Math.abs(deltaY)) {
                if (deltaX < -50) {
                    renderLightbox(activePhotoIndex + 1);
                } else {
                    renderLightbox(activePhotoIndex - 1);
                }
            }
        },
        { passive: true }
    );
}

function normalizePath(pathname) {
    const stripped = pathname.replace(/\/+$/, '');
    return stripped || '/';
}

function revealTargetSection(target) {
    if (!target) return;
    const scope = target.closest('.section') || target;
    if (scope.matches('[data-reveal]')) scope.classList.add('is-in');
    scope.querySelectorAll('[data-reveal]').forEach((el) => el.classList.add('is-in'));
    if (target.matches('[data-reveal]')) target.classList.add('is-in');
    target.querySelectorAll('[data-reveal]').forEach((el) => el.classList.add('is-in'));
}

function getHashTarget(hash) {
    if (!hash || hash === '#') return null;
    let id;
    try {
        id = decodeURIComponent(hash.slice(1));
    } catch {
        id = hash.slice(1);
    }
    return id ? document.getElementById(id) : null;
}

function scrollToHashTarget(hash, behavior) {
    const target = getHashTarget(hash);
    if (!target) return false;
    revealTargetSection(target);
    target.scrollIntoView({ behavior });
    return true;
}

const initialHash = window.location.hash;
const initialTarget = getHashTarget(initialHash);

if (initialTarget) {
    revealTargetSection(initialTarget);
    initialTarget.scrollIntoView({ behavior: 'auto' });
}

if (window.location.protocol.startsWith('http') && (window.location.pathname !== '/' || window.location.search || window.location.hash)) {
    window.history.replaceState(null, '', '/');
}

window.addEventListener('load', () => {
    if (initialTarget) {
        revealTargetSection(initialTarget);
        initialTarget.scrollIntoView({ behavior: 'auto' });
    }
    if (window.location.protocol.startsWith('http') && (window.location.pathname !== '/' || window.location.search || window.location.hash)) {
        window.history.replaceState(null, '', '/');
    }
});

window.addEventListener('pageshow', () => {
    document.documentElement.classList.remove('is-leaving');
    if (initialTarget) {
        revealTargetSection(initialTarget);
    }
    revealVisible();
});

function silenceVT(e) {
    const vt = e.viewTransition;
    if (!vt) return;
    if (vt.ready) vt.ready.catch(() => {});
    if (vt.updateCallbackDone) vt.updateCallbackDone.catch(() => {});
    if (vt.finished) vt.finished.catch(() => {});
}

window.addEventListener('pagereveal', silenceVT);
window.addEventListener('pageswap', silenceVT);

const supportsCrossDocVT =
    window.location.protocol.startsWith('http') &&
    'onpagereveal' in window &&
    typeof CSS !== 'undefined' &&
    CSS.supports('view-transition-name', 'page-main');

const isHome = document.body.dataset.page === 'home';
const mobileDock = document.getElementById('mobile-dock');
const mobileDockTopBtn = document.getElementById('mobile-dock-top');
const dockLinks = document.querySelectorAll('.mobile-dock__link[data-dock]');
const desktopNavLinks = document.querySelectorAll('.site-nav__icon-link[data-nav]');
const desktopDock = document.getElementById('desktop-dock');
const desktopDockLinks = document.querySelectorAll('.desktop-dock__link[data-dock-target]');
const backToTopButtons = document.querySelectorAll('.js-back-to-top');

function setActiveDock(key) {
    const dockTargetKey = key === 'home' ? 'top' : key;
    dockLinks.forEach((link) => {
        link.classList.toggle('is-active', link.dataset.dock === key);
    });
    desktopNavLinks.forEach((link) => {
        link.classList.toggle('is-active', link.dataset.nav === key);
    });
    desktopDockLinks.forEach((link) => {
        link.classList.toggle('is-active', link.dataset.dockTarget === dockTargetKey);
    });
}

backToTopButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
        if (isHome) setActiveDock('home');
    });
});

function syncMobileDockTop() {
    if (!mobileDockTopBtn) return;
    const showTop = window.scrollY > 180;
    mobileDockTopBtn.classList.toggle('is-visible', showTop);
    mobileDockTopBtn.inert = !showTop;
}

if (mobileDockTopBtn) {
    syncMobileDockTop();
    let mobileTopRaf = 0;
    window.addEventListener(
        'scroll',
        () => {
            if (mobileTopRaf) return;
            mobileTopRaf = requestAnimationFrame(() => {
                mobileTopRaf = 0;
                syncMobileDockTop();
            });
        },
        { passive: true }
    );
}

if (desktopDock || mobileDock) {
    const siteNavEl = document.querySelector('header.site-nav');
    const siteFooterEl = document.querySelector('footer.site-footer');
    let isNavVisible = siteNavEl ? siteNavEl.getBoundingClientRect().bottom > 0 : window.scrollY <= 120;
    let isFooterVisible = siteFooterEl ? siteFooterEl.getBoundingClientRect().top < window.innerHeight : false;
    let isLightboxOpen = Boolean(lightbox?.open);

    function updateDesktopDockVisibility() {
        if (desktopDock) {
            const shouldShow = !isNavVisible && !isFooterVisible && !isLightboxOpen;
            desktopDock.classList.toggle('is-visible', shouldShow);
            desktopDock.inert = !shouldShow;
        }
        if (mobileDock) {
            mobileDock.classList.toggle('is-hidden-lightbox', isLightboxOpen);
            mobileDock.inert = isLightboxOpen;
        }
    }

    if (desktopDock) {
        if ('IntersectionObserver' in window) {
            if (siteNavEl) {
                const navIO = new IntersectionObserver(
                    (entries) => {
                        isNavVisible = entries.some((entry) => entry.isIntersecting);
                        updateDesktopDockVisibility();
                    },
                    { threshold: 0 }
                );
                navIO.observe(siteNavEl);
            }
            if (siteFooterEl) {
                const footerIO = new IntersectionObserver(
                    (entries) => {
                        isFooterVisible = entries.some((entry) => entry.isIntersecting);
                        updateDesktopDockVisibility();
                    },
                    { threshold: 0 }
                );
                footerIO.observe(siteFooterEl);
            }
        } else {
            window.addEventListener(
                'scroll',
                () => {
                    isNavVisible = window.scrollY <= 120;
                    isFooterVisible = siteFooterEl ? siteFooterEl.getBoundingClientRect().top < window.innerHeight : false;
                    updateDesktopDockVisibility();
                },
                { passive: true }
            );
        }
    }

    if (lightbox) {
        const lbObserver = new MutationObserver(() => {
            isLightboxOpen = Boolean(lightbox.open);
            updateDesktopDockVisibility();
        });
        lbObserver.observe(lightbox, { attributes: true, attributeFilter: ['open'] });
        lightbox.addEventListener('close', () => {
            isLightboxOpen = false;
            updateDesktopDockVisibility();
        });
    }

    updateDesktopDockVisibility();
}

function syncDockByScroll() {
    if (!isHome || (!dockLinks.length && !desktopNavLinks.length && !desktopDockLinks.length)) return;
    const linimasaEl = document.getElementById('linimasa');
    const tentangEl = document.getElementById('tentang');
    const aktivitasEl = document.getElementById('aktivitas');
    const kontakEl = document.getElementById('kontak');
    const nearBottom = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 40;
    const threshold = window.innerHeight * 0.45;

    if (nearBottom || (kontakEl && kontakEl.getBoundingClientRect().top <= threshold)) {
        setActiveDock('kontak');
    } else if (aktivitasEl && aktivitasEl.getBoundingClientRect().top <= threshold) {
        setActiveDock('aktivitas');
    } else if (tentangEl && tentangEl.getBoundingClientRect().top <= threshold) {
        setActiveDock('tentang');
    } else if (linimasaEl && linimasaEl.getBoundingClientRect().top <= threshold) {
        setActiveDock('linimasa');
    } else {
        setActiveDock('home');
    }
}

if (dockLinks.length || desktopNavLinks.length || desktopDockLinks.length) {
    if (!isHome) {
        setActiveDock('galeri');
    } else if (initialHash === '#kontak') {
        setActiveDock('kontak');
    } else if (initialHash === '#aktivitas') {
        setActiveDock('aktivitas');
    } else if (initialHash === '#tentang') {
        setActiveDock('tentang');
    } else if (initialHash === '#linimasa') {
        setActiveDock('linimasa');
    } else {
        syncDockByScroll();
    }

    let dockRaf = 0;
    window.addEventListener(
        'scroll',
        () => {
            if (!isHome || dockRaf) return;
            dockRaf = requestAnimationFrame(() => {
                dockRaf = 0;
                syncDockByScroll();
            });
        },
        { passive: true }
    );
}

document.querySelectorAll('a[href]').forEach((link) => {
    link.addEventListener('click', (e) => {
        if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        if (link.target === '_blank' || link.hasAttribute('download')) return;

        const rawHref = link.getAttribute('href') || '';
        if (!rawHref || rawHref.startsWith('mailto:') || rawHref.startsWith('tel:') || rawHref.startsWith('javascript:')) return;

        const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

        if (rawHref.startsWith('#')) {
            if (scrollToHashTarget(rawHref, reduced ? 'auto' : 'smooth')) {
                e.preventDefault();
            }
            return;
        }

        let url;
        try {
            url = new URL(link.href, window.location.href);
        } catch {
            return;
        }
        if (url.origin !== window.location.origin) return;

        const targetPath = normalizePath(url.pathname);

        if (targetPath === '/' && url.hash) {
            if (!isHome) {
                window.history.replaceState(null, '', '/galeri');
                if (reduced || supportsCrossDocVT) return;
                e.preventDefault();
                document.documentElement.classList.add('is-leaving');
                setTimeout(() => {
                    window.location.href = url.href;
                }, 220);
                return;
            }
            if (scrollToHashTarget(url.hash, reduced ? 'auto' : 'smooth')) {
                e.preventDefault();
                if (url.hash === '#linimasa') setActiveDock('linimasa');
                if (url.hash === '#tentang') setActiveDock('tentang');
                if (url.hash === '#aktivitas') setActiveDock('aktivitas');
                if (url.hash === '#kontak') setActiveDock('kontak');
            }
            return;
        }

        if (targetPath === '/' && !url.hash) {
            if (isHome) {
                e.preventDefault();
                window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
                setActiveDock('home');
                return;
            }
            window.history.replaceState(null, '', '/galeri');
        }

        if (targetPath === '/galeri' && !isHome) {
            e.preventDefault();
            window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
            return;
        }

        if (reduced || supportsCrossDocVT) return;

        e.preventDefault();
        document.documentElement.classList.add('is-leaving');
        setTimeout(() => {
            window.location.href = url.href;
        }, 220);
    });
});

async function copyText(value) {
    if (navigator.clipboard && window.isSecureContext) {
        try {
            await navigator.clipboard.writeText(value);
            return true;
        } catch {
            // Fall through to the selection-based copy
        }
    }
    const area = document.createElement('textarea');
    area.value = value;
    area.setAttribute('readonly', '');
    area.className = 'visually-hidden';
    document.body.appendChild(area);
    area.select();
    area.setSelectionRange(0, value.length);
    let copied = false;
    try {
        copied = document.execCommand('copy');
    } catch {
        copied = false;
    }
    area.remove();
    return copied;
}

document.querySelectorAll('[data-copy]').forEach((btn) => {
    let resetTimer;
    btn.addEventListener('click', async () => {
        const value = btn.dataset.copy;
        if (!value) return;
        const copied = await copyText(value);
        clearTimeout(resetTimer);
        btn.dataset.state = copied ? 'copied' : 'error';
        btn.textContent = copied ? 'Tersalin' : 'Gagal menyalin';
        announce(copied ? 'Tersalin ke papan klip' : `Gagal menyalin. Salin manual: ${value}`);
        resetTimer = setTimeout(() => {
            delete btn.dataset.state;
            btn.textContent = 'Salin';
        }, 2500);
    });
});

// Spore-Viewfinder Custom Cursor System
(() => {
    const cursorRoot = document.getElementById('spore-cursor');
    const fxCanvas = document.getElementById('spore-cursor-fx');
    if (!cursorRoot || !fxCanvas) return;

    const coarseOrNarrowMq = window.matchMedia('(hover: none), (pointer: coarse), (max-width: 40rem)');
    const reducedMotionMq = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (coarseOrNarrowMq.matches || reducedMotionMq.matches) return;

    const ctx = fxCanvas.getContext('2d');
    const pinEl = cursorRoot.querySelector('.spore-cursor__pin');
    const cornerEls = [
        cursorRoot.querySelector('.spore-cursor__corner--tl'),
        cursorRoot.querySelector('.spore-cursor__corner--tr'),
        cursorRoot.querySelector('.spore-cursor__corner--bl'),
        cursorRoot.querySelector('.spore-cursor__corner--br'),
    ];
    if (!ctx || !pinEl || cornerEls.some((el) => !el)) return;

    const HOVER_SELECTOR = 'a[href], button:not(:disabled), .photo-card, .log-row--link, [role="button"]';
    const CORNER_SIZE = 12;
    const HALF_CORNER = CORNER_SIZE / 2;
    const ORBIT_RADIUS = 15;
    const ORBIT_SPEED_DEG = 35; // deg/s
    const LERP_FACTOR = 0.18;
    const BASE_PAD = 6;
    const PRESS_TIGHTEN = 3;
    const SPEED_THRESHOLD = 14;
    const MAX_PARTICLES = 24;
    const IDLE_PAUSE_MS = 1600;
    const BASE_ANGLES = [
        (-135 * Math.PI) / 180,
        (-45 * Math.PI) / 180,
        (135 * Math.PI) / 180,
        (45 * Math.PI) / 180,
    ];

    let enabled = true;
    let visible = false;
    let isPressed = false;
    let mouseX = -100;
    let mouseY = -100;
    let prevMouseX = -100;
    let prevMouseY = -100;
    let lastMoveTime = 0;

    let hoveredEl = null;
    let hoverRect = null;

    let orbitDeg = 0;
    let renderRotDeg = 0;
    const corners = [
        { x: -100, y: -100 },
        { x: -100, y: -100 },
        { x: -100, y: -100 },
        { x: -100, y: -100 },
    ];

    const rings = [];
    const spores = [];
    const trail = [];

    let rafId = 0;
    let lastFrameTs = 0;
    let canvasW = 0;
    let canvasH = 0;
    let dpr = 1;

    function getPalette() {
        const isLight = document.documentElement.dataset.mode === 'light';
        return isLight
            ? { ring1: '184, 107, 27', ring2: '201, 122, 36', ember: '184, 107, 27' }
            : { ring1: '216, 140, 53', ring2: '226, 149, 72', ember: '226, 149, 72' };
    }

    function resizeCanvas() {
        dpr = Math.min(window.devicePixelRatio || 1, 2);
        canvasW = window.innerWidth;
        canvasH = window.innerHeight;
        fxCanvas.width = Math.round(canvasW * dpr);
        fxCanvas.height = Math.round(canvasH * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    resizeCanvas();

    function isCursorRendered() {
        if (cursorRoot.hasAttribute('popover')) {
            try {
                if (!cursorRoot.matches(':popover-open')) return false;
            } catch {
                return false;
            }
        }
        return window.getComputedStyle(cursorRoot).display !== 'none';
    }

    function detachCursorPopover() {
        if (cursorRoot.hasAttribute('popover')) {
            if (typeof cursorRoot.hidePopover === 'function') {
                try {
                    if (cursorRoot.matches(':popover-open')) cursorRoot.hidePopover();
                } catch {}
            }
            cursorRoot.removeAttribute('popover');
        }
    }

    function attachCursorPopover(forceReopen = false) {
        if (!enabled || typeof cursorRoot.showPopover !== 'function') {
            detachCursorPopover();
            return false;
        }
        try {
            if (cursorRoot.getAttribute('popover') !== 'manual') {
                cursorRoot.setAttribute('popover', 'manual');
            }
            const isOpen = cursorRoot.matches(':popover-open');
            if (forceReopen && isOpen) {
                cursorRoot.hidePopover();
                cursorRoot.showPopover();
            } else if (!isOpen) {
                cursorRoot.showPopover();
            }
            return cursorRoot.matches(':popover-open');
        } catch {
            detachCursorPopover();
            return false;
        }
    }

    function syncNativeCursorHide() {
        const shouldHideOsCursor = visible && isCursorRendered();
        document.documentElement.classList.toggle('has-spore-cursor', shouldHideOsCursor);
    }

    function syncCursorForLightbox(forceReopen = false) {
        if (!enabled) return;
        const lbOpen = Boolean(lightbox && lightbox.open);
        if (lbOpen) {
            if (!visible) return;
            const ok = attachCursorPopover(forceReopen);
            if (!ok) {
                cursorRoot.classList.remove('is-active', 'is-hover');
                document.documentElement.classList.remove('has-spore-cursor');
                return;
            }
            cursorRoot.classList.add('is-active');
            syncNativeCursorHide();
        } else {
            detachCursorPopover();
            if (visible) {
                cursorRoot.classList.add('is-active');
                syncNativeCursorHide();
            }
        }
        if (visible) {
            const elAtPoint = document.elementFromPoint(mouseX, mouseY);
            const target = elAtPoint instanceof Element ? elAtPoint.closest(HOVER_SELECTOR) : null;
            setHoverTarget(target);
            startLoop();
        }
    }

    promoteSporeCursor = (forceReopen = false) => {
        syncCursorForLightbox(forceReopen);
    };

    function setHoverTarget(el) {
        if (el && el.closest('[inert]')) {
            el = null;
        }
        hoveredEl = el;
        hoverRect = hoveredEl ? hoveredEl.getBoundingClientRect() : null;
        cursorRoot.classList.toggle('is-hover', Boolean(hoveredEl));
    }

    function showCursor() {
        if (!enabled) return;
        const lbOpen = Boolean(lightbox && lightbox.open);
        if (lbOpen) {
            const ok = attachCursorPopover(false);
            if (!ok) {
                document.documentElement.classList.remove('has-spore-cursor');
                return;
            }
        } else {
            detachCursorPopover();
        }
        if (!isCursorRendered()) {
            document.documentElement.classList.remove('has-spore-cursor');
            return;
        }
        if (!visible) {
            visible = true;
            cursorRoot.classList.add('is-active');
        }
        syncNativeCursorHide();
    }

    function hideCursor() {
        if (visible) {
            visible = false;
            cursorRoot.classList.remove('is-active', 'is-hover');
            document.documentElement.classList.remove('has-spore-cursor');
        }
        detachCursorPopover();
        isPressed = false;
        hoveredEl = null;
        hoverRect = null;
        rings.length = 0;
        spores.length = 0;
        trail.length = 0;
        ctx.clearRect(0, 0, canvasW, canvasH);
        if (rafId) {
            cancelAnimationFrame(rafId);
            rafId = 0;
        }
    }

    function startLoop() {
        if (rafId || !visible || !enabled) return;
        lastFrameTs = performance.now();
        rafId = requestAnimationFrame(tick);
    }

    function spawnShutterBloom(x, y) {
        const now = performance.now();
        rings.push(
            { x, y, start: now, duration: 260, r0: 8, r1: 34, width: 1.5, primary: true },
            { x, y, start: now + 36, duration: 240, r0: 6, r1: 26, width: 1, primary: false }
        );
        const count = 7;
        const baseAngle = Math.random() * Math.PI * 2;
        for (let i = 0; i < count; i++) {
            if (spores.length >= MAX_PARTICLES) spores.shift();
            const angle = baseAngle + (i / count) * Math.PI * 2 + (Math.random() - 0.5) * 0.35;
            const dist = 16 + Math.random() * 16;
            spores.push({
                x,
                y,
                vx: Math.cos(angle) * dist,
                vy: Math.sin(angle) * dist,
                size: 1.2 + Math.random() * 1.1,
                start: now,
                duration: 240 + Math.random() * 60,
            });
        }
    }

    function emitLuminousTail(x, y, dx, dy, speed) {
        const now = performance.now();
        trail.push({ x, y, start: now, duration: 220 });
        if (trail.length > 16) trail.shift();

        const count = speed > 28 ? 2 : 1;
        for (let i = 0; i < count; i++) {
            if (spores.length >= MAX_PARTICLES) spores.shift();
            spores.push({
                x: x - dx * (0.2 + Math.random() * 0.4) + (Math.random() - 0.5) * 4,
                y: y - dy * (0.2 + Math.random() * 0.4) + (Math.random() - 0.5) * 4,
                vx: -dx * 0.18 + (Math.random() - 0.5) * 8,
                vy: -dy * 0.18 + (Math.random() - 0.5) * 8,
                size: 0.9 + Math.random() * 1.1,
                start: now,
                duration: 240 + Math.random() * 40,
            });
        }
    }

    function drawCanvas(now) {
        ctx.clearRect(0, 0, canvasW, canvasH);
        const palette = getPalette();

        // Tapered warm-amber head-torch trail
        for (let i = trail.length - 1; i >= 0; i--) {
            if (now - trail[i].start >= trail[i].duration) {
                trail.splice(i, 1);
            }
        }
        if (trail.length > 1) {
            ctx.lineCap = 'round';
            for (let i = 1; i < trail.length; i++) {
                const p0 = trail[i - 1];
                const p1 = trail[i];
                const life = 1 - (now - p1.start) / p1.duration;
                if (life <= 0) continue;
                const progress = i / trail.length;
                ctx.beginPath();
                ctx.moveTo(p0.x, p0.y);
                ctx.lineTo(p1.x, p1.y);
                ctx.strokeStyle = `rgba(${palette.ring2}, ${(life * progress * 0.42).toFixed(3)})`;
                ctx.lineWidth = 0.8 + progress * 2.4;
                ctx.stroke();
            }
        }

        // Shutter Bloom concentric rings
        for (let i = rings.length - 1; i >= 0; i--) {
            const r = rings[i];
            const elapsed = now - r.start;
            if (elapsed < 0) continue;
            const t = elapsed / r.duration;
            if (t >= 1) {
                rings.splice(i, 1);
                continue;
            }
            const eased = 1 - Math.pow(1 - t, 3);
            const radius = r.r0 + (r.r1 - r.r0) * eased;
            const alpha = (1 - t) * (r.primary ? 0.8 : 0.55);
            ctx.beginPath();
            ctx.arc(r.x, r.y, radius, 0, Math.PI * 2);
            ctx.strokeStyle = `rgba(${r.primary ? palette.ring1 : palette.ring2}, ${alpha.toFixed(3)})`;
            ctx.lineWidth = r.width;
            ctx.stroke();
        }

        // Micro-spore dots & ember specks
        for (let i = spores.length - 1; i >= 0; i--) {
            const s = spores[i];
            const t = (now - s.start) / s.duration;
            if (t >= 1) {
                spores.splice(i, 1);
                continue;
            }
            const eased = 1 - Math.pow(1 - t, 3);
            const px = s.x + s.vx * eased;
            const py = s.y + s.vy * eased;
            const alpha = (1 - t) * 0.85;
            ctx.beginPath();
            ctx.arc(px, py, s.size * (1 - t * 0.35), 0, Math.PI * 2);
            ctx.fillStyle = `rgba(${palette.ember}, ${alpha.toFixed(3)})`;
            ctx.fill();
        }
    }

    function tick(now) {
        rafId = 0;
        if (!visible || !enabled) return;

        const dt = Math.min((now - lastFrameTs) / 1000, 0.05);
        lastFrameTs = now;

        const targetCoords = [];
        let targetRot = 0;
        let isOrbiting = false;

        if (hoveredEl && hoveredEl.isConnected && hoverRect) {
            const pad = isPressed ? BASE_PAD - PRESS_TIGHTEN : BASE_PAD;
            targetCoords.push(
                { x: hoverRect.left - pad, y: hoverRect.top - pad },
                { x: hoverRect.right + pad - CORNER_SIZE, y: hoverRect.top - pad },
                { x: hoverRect.left - pad, y: hoverRect.bottom + pad - CORNER_SIZE },
                { x: hoverRect.right + pad - CORNER_SIZE, y: hoverRect.bottom + pad - CORNER_SIZE }
            );
            targetRot = 0;
        } else {
            isOrbiting = now - lastMoveTime < IDLE_PAUSE_MS;
            if (isOrbiting) {
                orbitDeg = (orbitDeg + ORBIT_SPEED_DEG * dt) % 360;
            }
            const rad = (orbitDeg * Math.PI) / 180;
            const radius = isPressed ? ORBIT_RADIUS - 3 : ORBIT_RADIUS;
            for (let i = 0; i < 4; i++) {
                const a = BASE_ANGLES[i] + rad;
                targetCoords.push({
                    x: mouseX + Math.cos(a) * radius - HALF_CORNER,
                    y: mouseY + Math.sin(a) * radius - HALF_CORNER,
                });
            }
            targetRot = orbitDeg;
        }

        // Shortest-angle lerp for rotation
        let rotDelta = ((targetRot - renderRotDeg + 540) % 360) - 180;
        if (Math.abs(rotDelta) < 0.05) {
            renderRotDeg = targetRot;
            rotDelta = 0;
        } else {
            renderRotDeg += rotDelta * LERP_FACTOR;
        }

        let maxDelta = Math.abs(rotDelta);
        for (let i = 0; i < 4; i++) {
            const dx = targetCoords[i].x - corners[i].x;
            const dy = targetCoords[i].y - corners[i].y;
            if (Math.abs(dx) < 0.08 && Math.abs(dy) < 0.08) {
                corners[i].x = targetCoords[i].x;
                corners[i].y = targetCoords[i].y;
            } else {
                corners[i].x += dx * LERP_FACTOR;
                corners[i].y += dy * LERP_FACTOR;
                maxDelta = Math.max(maxDelta, Math.abs(dx), Math.abs(dy));
            }
            cornerEls[i].style.transform = `translate3d(${corners[i].x.toFixed(2)}px, ${corners[i].y.toFixed(2)}px, 0) rotate(${renderRotDeg.toFixed(2)}deg)`;
        }

        const hasFx = rings.length > 0 || spores.length > 0 || trail.length > 0;
        if (hasFx) {
            drawCanvas(now);
        }

        const stillHasFx = rings.length > 0 || spores.length > 0 || trail.length > 0;
        if (stillHasFx || maxDelta >= 0.1 || isOrbiting) {
            rafId = requestAnimationFrame(tick);
        }
    }

    window.addEventListener(
        'pointermove',
        (e) => {
            if (!enabled || e.pointerType !== 'mouse') return;
            const x = e.clientX;
            const y = e.clientY;
            const wasHidden = !visible;

            prevMouseX = wasHidden ? x : mouseX;
            prevMouseY = wasHidden ? y : mouseY;
            mouseX = x;
            mouseY = y;
            lastMoveTime = performance.now();

            // Zero-lag direct tracking for The Spore Pin
            pinEl.style.transform = `translate3d(${x}px, ${y}px, 0)`;

            if (wasHidden) {
                const rad = (orbitDeg * Math.PI) / 180;
                for (let i = 0; i < 4; i++) {
                    const a = BASE_ANGLES[i] + rad;
                    corners[i].x = x + Math.cos(a) * ORBIT_RADIUS - HALF_CORNER;
                    corners[i].y = y + Math.sin(a) * ORBIT_RADIUS - HALF_CORNER;
                    cornerEls[i].style.transform = `translate3d(${corners[i].x.toFixed(2)}px, ${corners[i].y.toFixed(2)}px, 0) rotate(${renderRotDeg.toFixed(2)}deg)`;
                }
                showCursor();
            } else if (lightbox && lightbox.open) {
                let openInTopLayer = false;
                try {
                    openInTopLayer = cursorRoot.matches(':popover-open');
                } catch {}
                if (!openInTopLayer) {
                    syncCursorForLightbox(true);
                }
            }

            const dx = x - prevMouseX;
            const dy = y - prevMouseY;
            const speed = Math.hypot(dx, dy);
            if (!wasHidden && speed > SPEED_THRESHOLD) {
                emitLuminousTail(x, y, dx, dy, speed);
            }

            const target = e.target instanceof Element ? e.target.closest(HOVER_SELECTOR) : null;
            if (target !== hoveredEl) {
                setHoverTarget(target);
            } else if (hoveredEl) {
                hoverRect = hoveredEl.getBoundingClientRect();
            }

            startLoop();
        },
        { passive: true }
    );

    window.addEventListener('pointerdown', (e) => {
        if (!enabled || e.pointerType !== 'mouse') return;
        isPressed = true;
        mouseX = e.clientX;
        mouseY = e.clientY;
        lastMoveTime = performance.now();
        pinEl.style.transform = `translate3d(${mouseX}px, ${mouseY}px, 0)`;
        if (hoveredEl && hoveredEl.isConnected) {
            hoverRect = hoveredEl.getBoundingClientRect();
        }
        showCursor();
        spawnShutterBloom(mouseX, mouseY);
        startLoop();
    });

    window.addEventListener('pointerup', (e) => {
        if (e.pointerType !== 'mouse') return;
        isPressed = false;
        if (visible) startLoop();
    });

    window.addEventListener('pointercancel', () => {
        isPressed = false;
    });

    window.addEventListener(
        'scroll',
        () => {
            if (!visible || !enabled) return;
            const elAtPoint = document.elementFromPoint(mouseX, mouseY);
            const target = elAtPoint instanceof Element ? elAtPoint.closest(HOVER_SELECTOR) : null;
            if (target !== hoveredEl) {
                setHoverTarget(target);
            } else if (hoveredEl) {
                hoverRect = hoveredEl.getBoundingClientRect();
            }
            startLoop();
        },
        { passive: true }
    );

    window.addEventListener('resize', () => {
        if (coarseOrNarrowMq.matches || reducedMotionMq.matches) {
            enabled = false;
            hideCursor();
            return;
        }
        enabled = true;
        resizeCanvas();
        if (hoveredEl && hoveredEl.isConnected) {
            hoverRect = hoveredEl.getBoundingClientRect();
            startLoop();
        }
    });

    document.addEventListener('pointerleave', (e) => {
        if (e.pointerType === 'mouse' || !e.pointerType) hideCursor();
    });

    document.addEventListener('mouseout', (e) => {
        if (!e.relatedTarget && !e.toElement) hideCursor();
    });

    window.addEventListener('blur', hideCursor);

    if (lightbox) {
        const cursorLbObserver = new MutationObserver(() => {
            syncCursorForLightbox(Boolean(lightbox.open));
        });
        cursorLbObserver.observe(lightbox, { attributes: true, attributeFilter: ['open'] });
        lightbox.addEventListener('close', () => {
            syncCursorForLightbox(false);
        });
    }

    const onGuardChange = () => {
        if (coarseOrNarrowMq.matches || reducedMotionMq.matches) {
            enabled = false;
            hideCursor();
        } else {
            enabled = true;
            resizeCanvas();
        }
    };
    coarseOrNarrowMq.addEventListener?.('change', onGuardChange);
    reducedMotionMq.addEventListener?.('change', onGuardChange);
})();

// Left Interactive Scrollbar (Spine)
(() => {
    const spineEl = document.getElementById('page-spine');
    const thumbEl = document.getElementById('page-spine-thumb');
    const trackEl = spineEl?.querySelector('.spine__track');
    if (!spineEl || !thumbEl || !trackEl) return;

    const MIN_THUMB_HEIGHT = 36;
    let isDragging = false;
    let dragPointerId = -1;
    let pointerOffsetY = 0;
    let spineRaf = 0;

    function getMetrics() {
        const scrollHeight = document.documentElement.scrollHeight;
        const clientHeight = window.innerHeight;
        const maxScroll = scrollHeight - clientHeight;
        const trackHeight = trackEl.clientHeight;
        const thumbHeight =
            scrollHeight > 0 && trackHeight > 0
                ? Math.max(MIN_THUMB_HEIGHT, Math.round((clientHeight / scrollHeight) * trackHeight))
                : MIN_THUMB_HEIGHT;
        const maxThumbY = Math.max(0, trackHeight - thumbHeight);
        return { scrollHeight, clientHeight, maxScroll, trackHeight, thumbHeight, maxThumbY };
    }

    function updateSpine() {
        const { maxScroll, trackHeight, thumbHeight, maxThumbY } = getMetrics();
        if (maxScroll <= 2) {
            spineEl.classList.add('is-hidden');
            spineEl.setAttribute('aria-valuenow', '0');
            return;
        }
        spineEl.classList.remove('is-hidden');
        if (trackHeight <= 0) return;

        const ratio = Math.min(1, Math.max(0, window.scrollY / maxScroll));
        const thumbY = ratio * maxThumbY;
        thumbEl.style.height = `${thumbHeight}px`;
        thumbEl.style.transform = `translate3d(0, ${thumbY.toFixed(2)}px, 0)`;
        spineEl.setAttribute('aria-valuenow', String(Math.round(ratio * 100)));
    }

    function scheduleSpineUpdate() {
        if (spineRaf) return;
        spineRaf = requestAnimationFrame(() => {
            spineRaf = 0;
            updateSpine();
        });
    }

    function scrollToPointerY(clientY) {
        const { maxScroll, maxThumbY } = getMetrics();
        if (maxScroll <= 2) return;
        const trackRect = trackEl.getBoundingClientRect();
        const ratio = maxThumbY > 0 ? Math.min(1, Math.max(0, (clientY - trackRect.top - pointerOffsetY) / maxThumbY)) : 0;
        window.scrollTo({ top: ratio * maxScroll, behavior: 'instant' });
        updateSpine();
    }

    spineEl.addEventListener('pointerdown', (e) => {
        if (e.button !== 0) return;
        const { maxScroll, trackHeight, thumbHeight } = getMetrics();
        if (maxScroll <= 2 || trackHeight <= 0) return;

        e.preventDefault();
        isDragging = true;
        dragPointerId = e.pointerId;
        try {
            spineEl.setPointerCapture(e.pointerId);
        } catch {}
        document.documentElement.classList.add('is-spine-dragging');

        const grabbedThumb = e.target === thumbEl || thumbEl.contains(e.target);
        if (grabbedThumb) {
            const thumbRect = thumbEl.getBoundingClientRect();
            pointerOffsetY = e.clientY - thumbRect.top;
        } else {
            pointerOffsetY = thumbHeight / 2;
            scrollToPointerY(e.clientY);
        }
    });

    spineEl.addEventListener('pointermove', (e) => {
        if (!isDragging || e.pointerId !== dragPointerId) return;
        scrollToPointerY(e.clientY);
    });

    function endDrag(e) {
        if (!isDragging) return;
        if (e && e.pointerId !== undefined && e.pointerId !== dragPointerId) return;
        if (dragPointerId !== -1) {
            try {
                if (spineEl.hasPointerCapture(dragPointerId)) {
                    spineEl.releasePointerCapture(dragPointerId);
                }
            } catch {}
        }
        isDragging = false;
        dragPointerId = -1;
        document.documentElement.classList.remove('is-spine-dragging');
    }

    spineEl.addEventListener('pointerup', endDrag);
    spineEl.addEventListener('pointercancel', endDrag);
    spineEl.addEventListener('lostpointercapture', endDrag);

    window.addEventListener('scroll', scheduleSpineUpdate, { passive: true });
    window.addEventListener('resize', scheduleSpineUpdate, { passive: true });
    window.addEventListener('load', updateSpine);

    if ('ResizeObserver' in window && document.body) {
        const bodyResizeObserver = new ResizeObserver(scheduleSpineUpdate);
        bodyResizeObserver.observe(document.body);
    }

    updateSpine();
})();

// GitHub Activity Section Hydration & Tooltip
(() => {
    const section = document.getElementById('aktivitas');
    if (!section) return;

    const totalEl = document.getElementById('gh-total');
    const profileLinkEl = document.getElementById('gh-profile-link');
    const profileNameEl = profileLinkEl?.querySelector('.gh-profile-name');
    const cardEl = document.getElementById('gh-card');
    const graphWrapEl = document.getElementById('gh-graph-wrap');
    const monthsEl = document.getElementById('gh-months');
    const gridEl = document.getElementById('gh-grid');
    const tooltipEl = document.getElementById('gh-tooltip');
    const fallbackUsername = (section.dataset.githubUsername || '').trim();

    const MONTHS_ID = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
    const numFmt = new Intl.NumberFormat('id-ID');

    function syncProfileLink(username) {
        if (!profileLinkEl || !username) return;
        profileLinkEl.href = `https://github.com/${encodeURIComponent(username)}`;
        profileLinkEl.setAttribute('aria-label', `Profil GitHub ${username}`);
        if (profileNameEl) {
            profileNameEl.textContent = username;
        }
        profileLinkEl.hidden = false;
    }

    function formatDateId(isoDate) {
        const parts = String(isoDate || '').split('-');
        if (parts.length !== 3) return isoDate;
        const year = Number(parts[0]);
        const monthIdx = Number(parts[1]) - 1;
        const day = Number(parts[2]);
        if (!year || monthIdx < 0 || monthIdx > 11 || !day) return isoDate;
        return `${day} ${MONTHS_ID[monthIdx]} ${year}`;
    }

    function showTooltip(cell) {
        if (!tooltipEl || !cardEl || !cell?.dataset.date) return;
        const count = Number(cell.dataset.count || 0);
        const dateLabel = formatDateId(cell.dataset.date);
        tooltipEl.textContent =
            count > 0
                ? `${numFmt.format(count)} kontribusi · ${dateLabel}`
                : `Tidak ada kontribusi · ${dateLabel}`;
        tooltipEl.hidden = false;

        const cardRect = cardEl.getBoundingClientRect();
        const cellRect = cell.getBoundingClientRect();
        const tipWidth = tooltipEl.offsetWidth || 180;
        const rawLeft = cellRect.left - cardRect.left + cellRect.width / 2;
        const minLeft = tipWidth / 2 + 8;
        const maxLeft = Math.max(minLeft, cardRect.width - tipWidth / 2 - 8);
        const clampedLeft = Math.min(maxLeft, Math.max(minLeft, rawLeft));
        const top = cellRect.top - cardRect.top;

        tooltipEl.style.left = `${clampedLeft.toFixed(1)}px`;
        tooltipEl.style.top = `${top.toFixed(1)}px`;
    }

    function hideTooltip() {
        if (tooltipEl) tooltipEl.hidden = true;
    }

    function renderFallback(message, username) {
        if (totalEl) totalEl.textContent = message;
        if (username) syncProfileLink(username);
        if (cardEl) {
            const box = document.createElement('div');
            box.className = 'gh-fallback';
            const p = document.createElement('p');
            p.textContent = message;
            box.appendChild(p);
            if (username) {
                const a = document.createElement('a');
                a.className = 'btn btn--secondary';
                a.href = `https://github.com/${encodeURIComponent(username)}`;
                a.target = '_blank';
                a.rel = 'noopener noreferrer';
                a.textContent = `Lihat profil ${username}`;
                box.appendChild(a);
            }
            cardEl.replaceChildren(box);
        }
    }

    function renderHeatmap(days) {
        if (!gridEl || !monthsEl) return;
        const frag = document.createDocumentFragment();
        const monthFrag = document.createDocumentFragment();

        if (!days.length) {
            gridEl.replaceChildren();
            monthsEl.replaceChildren();
            return;
        }

        const firstDate = new Date(`${days[0].date}T00:00:00Z`);
        const leadEmpty = Number.isFinite(firstDate.getTime()) ? firstDate.getUTCDay() : 0;
        const weeks = Math.max(1, Math.ceil((leadEmpty + days.length) / 7));
        if (graphWrapEl) {
            graphWrapEl.style.setProperty('--gh-weeks', String(weeks));
        }

        for (let i = 0; i < leadEmpty; i++) {
            const spacer = document.createElement('span');
            spacer.className = 'gh-cell gh-cell--spacer';
            spacer.setAttribute('aria-hidden', 'true');
            frag.appendChild(spacer);
        }

        let lastMonth = -1;
        let lastLabelWeek = -3;

        days.forEach((day, idx) => {
            const cellIndex = leadEmpty + idx;
            const colIndex = Math.floor(cellIndex / 7);
            const weekCol = colIndex + 1;
            const parts = String(day.date || '').split('-');
            const mIdx = Number(parts[1]) - 1;
            if (mIdx >= 0 && mIdx <= 11 && mIdx !== lastMonth) {
                if (weekCol - lastLabelWeek >= 3 && weekCol <= weeks - 2) {
                    const label = document.createElement('span');
                    label.className = 'gh-month';
                    label.style.gridColumn = String(weekCol);
                    label.textContent = MONTHS_ID[mIdx];
                    monthFrag.appendChild(label);
                    lastLabelWeek = weekCol;
                }
                lastMonth = mIdx;
            }

            const cell = document.createElement('span');
            cell.className = 'gh-cell';
            cell.tabIndex = 0;
            cell.dataset.date = day.date;
            cell.dataset.count = String(day.count);
            cell.dataset.level = String(day.level);
            const dateLabel = formatDateId(day.date);
            cell.setAttribute(
                'aria-label',
                day.count > 0
                    ? `${numFmt.format(day.count)} kontribusi pada ${dateLabel}`
                    : `Tidak ada kontribusi pada ${dateLabel}`
            );
            frag.appendChild(cell);
        });

        monthsEl.replaceChildren(monthFrag);
        gridEl.replaceChildren(frag);
    }

    if (gridEl) {
        gridEl.addEventListener('pointerover', (e) => {
            const cell = e.target instanceof Element ? e.target.closest('.gh-cell[data-date]') : null;
            if (cell) showTooltip(cell);
        });
        gridEl.addEventListener('pointerleave', hideTooltip);
        gridEl.addEventListener('focusin', (e) => {
            const cell = e.target instanceof Element ? e.target.closest('.gh-cell[data-date]') : null;
            if (cell) showTooltip(cell);
        });
        gridEl.addEventListener('focusout', hideTooltip);
        gridEl.addEventListener('click', (e) => {
            const cell = e.target instanceof Element ? e.target.closest('.gh-cell[data-date]') : null;
            if (cell) showTooltip(cell);
        });
    }

    window.addEventListener('scroll', hideTooltip, { passive: true });

    fetch('/api/github-activity')
        .then((res) => (res.ok ? res.json() : null))
        .then((data) => {
            if (!data || !data.ok) {
                const user = data?.username || fallbackUsername;
                const msg =
                    data && data.configured === false
                        ? 'Aktivitas GitHub belum dikonfigurasi.'
                        : 'Aktivitas GitHub belum dapat dimuat saat ini.';
                renderFallback(msg, user);
                return;
            }

            if (totalEl) {
                const total = Number(data.total) || 0;
                totalEl.textContent = `${numFmt.format(total)} kontribusi dalam setahun terakhir`;
            }
            if (data.username) {
                syncProfileLink(data.username);
            }

            renderHeatmap(Array.isArray(data.days) ? data.days : []);
        })
        .catch(() => {
            renderFallback('Aktivitas GitHub belum dapat dimuat saat ini.', fallbackUsername);
        });
})();
