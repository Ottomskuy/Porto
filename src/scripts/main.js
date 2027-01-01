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

document.querySelectorAll('.photo-card').forEach((card) => {
    card.addEventListener('click', () => {
        if (!lightbox) return;
        const panel = card.closest('.gallery-section, .featured-grid');
        activeAlbumCards = panel ? Array.from(panel.querySelectorAll('.photo-card')) : [card];
        renderLightbox(activeAlbumCards.indexOf(card));
        lightbox.showModal();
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
    const kontakEl = document.getElementById('kontak');
    const nearBottom = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 40;
    const threshold = window.innerHeight * 0.45;

    if (nearBottom || (kontakEl && kontakEl.getBoundingClientRect().top <= threshold)) {
        setActiveDock('kontak');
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
