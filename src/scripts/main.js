document.documentElement.classList.add('js');

const modeToggle = document.getElementById('mode-toggle');
const modeLabel = modeToggle?.querySelector('[data-mode-label]');
function syncModeButton() {
    if (!modeToggle) return;
    const isLight = document.documentElement.dataset.mode === 'light';
    const nextLabel = isLight ? 'Mode Gelap' : 'Mode Terang';
    if (modeLabel) {
        modeLabel.textContent = nextLabel;
    } else {
        modeToggle.textContent = nextLabel;
    }
    modeToggle.dataset.tooltip = nextLabel;
    modeToggle.setAttribute('aria-pressed', String(isLight));
    modeToggle.setAttribute('aria-label', isLight ? 'Ganti ke mode gelap' : 'Ganti ke mode terang');
}
syncModeButton();

let themeTransitionTimer;
if (modeToggle) {
    modeToggle.addEventListener('click', () => {
        clearTimeout(themeTransitionTimer);
        const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        if (reduced) {
            document.documentElement.classList.remove('theme-transition');
        } else {
            document.documentElement.classList.add('theme-transition');
        }
        const next = document.documentElement.dataset.mode === 'light' ? 'dark' : 'light';
        document.documentElement.dataset.mode = next;
        localStorage.setItem('porto-mode', next);
        syncModeButton();
        if (!reduced) {
            themeTransitionTimer = setTimeout(() => {
                document.documentElement.classList.remove('theme-transition');
            }, 350);
        }
    });
}

const galleryFilterButtons = document.querySelectorAll('#gallery-filter .pill-btn');
const gallerySections = document.querySelectorAll('[data-event-section]');

galleryFilterButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
        const target = btn.dataset.event;
        galleryFilterButtons.forEach((b) => {
            const active = b === btn;
            b.classList.toggle('is-active', active);
            b.setAttribute('aria-pressed', String(active));
        });
        gallerySections.forEach((sec) => {
            const show = target === 'all' || sec.dataset.eventSection === target;
            sec.classList.toggle('is-hidden', !show);
            sec.classList.remove('is-entering');
            if (show) {
                sec.querySelectorAll('.photo-card, .video-card').forEach((el, idx) => {
                    el.style.setProperty('--i', String(idx % 6));
                    el.classList.add('is-in');
                });
                requestAnimationFrame(() => {
                    sec.classList.add('is-entering');
                });
            }
        });
    });
});

const filterButtons = document.querySelectorAll('#linimasa .pill-btn');
const logRows = document.querySelectorAll('.log-row[data-era]');

filterButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
        const filter = btn.dataset.filter;
        filterButtons.forEach((b) => {
            const active = b === btn;
            b.classList.toggle('is-active', active);
            b.setAttribute('aria-pressed', String(active));
        });

        let visibleIndex = 0;
        logRows.forEach((row) => {
            const show = filter === 'all' || row.dataset.era === filter;
            row.classList.toggle('is-hidden', !show);
            row.classList.remove('is-entering');
            if (show) {
                row.style.setProperty('--i', String(visibleIndex++));
                row.classList.add('is-in');
                requestAnimationFrame(() => {
                    row.classList.add('is-entering');
                });
            }
        });
    });
});

const albumTabs = document.querySelectorAll('.album-tabs[role="tablist"] .pill-btn[aria-controls]');
const albumPanels = document.querySelectorAll('.album-panels .album-panel');

albumTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
        const targetId = tab.getAttribute('aria-controls');
        albumTabs.forEach((t) => {
            const active = t === tab;
            t.classList.toggle('is-active', active);
            t.setAttribute('aria-selected', String(active));
        });

        albumPanels.forEach((panel) => {
            const isTarget = panel.id === targetId;
            panel.classList.toggle('is-active', isTarget);
            if (isTarget) {
                panel.querySelectorAll('[data-reveal]').forEach((el) => el.classList.add('is-in'));
            }
        });
    });
});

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

if ('IntersectionObserver' in window) {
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
} else {
    revealTargets.forEach((el) => el.classList.add('is-in'));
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
        lightboxCaption.textContent = `${card.dataset.caption || ''} (${activePhotoIndex + 1} dari ${activeAlbumCards.length})`;
    }
}

document.querySelectorAll('.photo-card').forEach((card) => {
    card.addEventListener('click', () => {
        if (!lightbox) return;
        const panel = card.closest('.album-panel, .gallery-section');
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
    document.querySelectorAll('[data-reveal]:not(.is-in)').forEach((el) => {
        if (el.getBoundingClientRect().top < window.innerHeight) {
            el.classList.add('is-in');
        }
    });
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
const dockLinks = document.querySelectorAll('.mobile-dock__link[data-dock]');
const desktopNavLinks = document.querySelectorAll('.site-nav__icon-link[data-nav]');

function setActiveDock(key) {
    dockLinks.forEach((link) => {
        link.classList.toggle('is-active', link.dataset.dock === key);
    });
    desktopNavLinks.forEach((link) => {
        link.classList.toggle('is-active', link.dataset.nav === key);
    });
}

function syncDockByScroll() {
    if (!isHome || (!dockLinks.length && !desktopNavLinks.length)) return;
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

if (dockLinks.length || desktopNavLinks.length) {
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

document.querySelectorAll('[data-copy]').forEach((btn) => {
    btn.addEventListener('click', async () => {
        const value = btn.dataset.copy;
        if (!value || !navigator.clipboard) return;
        try {
            await navigator.clipboard.writeText(value);
            btn.dataset.state = 'copied';
            btn.textContent = 'Tersalin';
            setTimeout(() => {
                delete btn.dataset.state;
                btn.textContent = 'Salin';
            }, 2500);
        } catch {
            // Clipboard access may be blocked on insecure origins
        }
    });
});
