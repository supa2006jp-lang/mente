// The app shell is safe to cache. User records stay in IndexedDB/localStorage.
const APP_BUILD = '20270101-maintenance214';
const CACHE_NAME = 'maintenance-next-static-' + APP_BUILD;
const CACHE_PREFIX = 'maintenance-next-static-';
const SHELL_FILES = [
    './app-equipment-workspace.js?v=20261229-maintenance186',
    './app-record-assist.js?v=20261213-maintenance89',
    './app-worktime-evidence.js?v=20261228-maintenance183',
    './app-search-presets.js?v=20261229-maintenance188',
    './app-five-s-management.js?v=20261229-maintenance189',
    './app-unified-search.js?v=20261229-maintenance189',
    './app-photo-export.js?v=20261115-workspace6',
    './workspace-improvements.css?v=20270101-maintenance214',
    './',
    './index.html',
    './assets/vendor/fontsource/inter/5.2.6/index.css',
    './assets/vendor/fontsource/noto-sans-jp/5.2.6/index.css',
    './all.min.css?v=20270101-maintenance214',
    './style.css?v=20270101-maintenance214',
    './part-orders.css?v=20270101-maintenance214',
    './part-inventory.css?v=20270101-maintenance214',
    './docs/parts-inventory.html',
    './assets/calendar-title.webp',
    './assets/dashboard-title.webp',
    './assets/five-s-title.webp',
    './assets/guides-header-title.webp',
    './assets/maintenance-book-title.webp',
    './assets/maintenance-cycle-title.webp',
    './assets/maintenance-history-title.webp',
    './assets/media-header-title.webp',
    './assets/outlook-assist-title.webp',
    './assets/parts-header-title.webp',
    './assets/ranking-header-title.webp',
    './assets/skill-map-header-title.webp',
    './assets/tips-header-title.webp',
    './assets/tips-register-title.webp',
    './assets/todo-list-title.webp',
    './assets/worktime-header-title.webp',
    './assets/view-guide-analysis.svg',
    './assets/view-guide-calendar-day.webp',
    './assets/view-guide-todos.svg',
    './assets/view-guide-dashboard.svg',
    './assets/view-guide-history.svg',
    './assets/view-guide-guides.svg',
    './assets/view-guide-machines.svg',
    './assets/view-guide-worktime.svg',
    './assets/view-guide-ranking.svg',
    './assets/view-guide-workers.svg',
    './assets/view-guide-tips.webp',
    './assets/view-guide-five-s.webp',
    './assets/view-guide-photos.webp',
    './assets/view-guide-outlook.webp',
    './assets/vendor/chart.js/4.6.1/chart.umd.min.js',
    './assets/vendor/chartjs-plugin-datalabels/2.2.0/chartjs-plugin-datalabels.min.js',
    './assets/vendor/kuromoji/0.1.2/kuromoji.js',
    './assets/vendor/kuroshiro/1.2.0/kuroshiro.min.js',
    './assets/vendor/kuroshiro-analyzer-kuromoji/1.1.0/kuroshiro-analyzer-kuromoji.min.js',
    './store.js?v=20261230-maintenance202',
    './app.js?v=20270101-maintenance214',
    './app-storage-protection.js?v=20261214-maintenance104',
    './app-settings.js?v=20261213-maintenance89',
    './app-todos.js?v=20261229-maintenance186',
    './app-shift-notebook-settings.js',
    './app-calendar.js?v=20261229-maintenance189',
    './app-calendar-details.js?v=20261229-maintenance189',
    './app-shift-notebook-editor.js?v=20261129-ledger6',
    './app-calendar-support.js?v=20261229-maintenance189',
    './app-departments.js?v=20261227-maintenance174',
    './app-machines.js?v=20270101-maintenance214',
    './app-maintenance-forms.js?v=20261229-maintenance188',
    './app-history.js?v=20270101-maintenance214',
    './app-analysis-dashboard.js?v=20261230-maintenance190',
    './app-ranking-guides.js?v=20270101-maintenance214',
    './app-tips.js?v=20261229-maintenance189',
    './app-skills.js?v=20270101-maintenance214',
    './app-outlook-assist.js?v=20270101-maintenance214',
    './app-worktime.js?v=20261229-maintenance187',
    './app-archives.js?v=20261213-maintenance95',
    './app-hard-delete.js?v=20261229-maintenance186',
    './app-persistence.js?v=20261229-maintenance189',
    './app-recovery.js?v=20270101-maintenance214',
    './app-recovery-diagnostics.js?v=20261214-maintenance104',
    './app-csv.js?v=20261229-maintenance184',
    './app-parts-catalog.js?v=20261230-maintenance190',
    './app-part-orders.js?v=20270101-maintenance214',
    './app-part-inventory.js?v=20261229-maintenance189',
    './app-import-input.js?v=20261205-maintenance61',
    './app-import-undo.js?v=20261213-maintenance89',
    './app-import-review.js?v=20261228-maintenance181',
    './app-misc-analysis.js?v=20270101-maintenance214',
    './assets/vendor/ffmpeg/0.11.6/ffmpeg.min.js',
    './assets/vendor/ffmpeg/0.11.6/046d0074eee1d99a674a.js',
    './app-dom-actions.js',
    './app-edit-safety.js?v=20261229-maintenance186',
    './app-photo-selection.js?v=20261228-maintenance182',
    './app-photo-appearance.js?v=20261227-maintenance178',
    './app-photo-direct-color.js?v=20261228-maintenance182',
    './app-image-edit-workspace.js?v=20261228-maintenance182',
    './app-photo-drawing-tools.js?v=20261228-maintenance182',
    './app-photo-drawing-plus.js?v=20261228-maintenance180',
    './app-photo-annotations.js?v=20261228-maintenance182',
    './app-photo-annotation-editor.js?v=20261228-maintenance182',
    './app-photo-precision.js?v=20261226-maintenance170',
    './app-photo-lens-ink.js?v=20261228-maintenance180',
    './app-photo-vertices.js?v=20261226-maintenance168',
    './app-photo-layout.js?v=20261226-maintenance170',
    './app-photo-shape-tools.js?v=20261228-maintenance182',
    './app-photo-drawing-assist.js?v=20261228-maintenance182',
    './app-photo-lens-tools.js?v=20261226-maintenance164',
    './app-photo-comparison-output.js?v=20261226-maintenance170',
    './app-photo-geometry.js?v=20261226-maintenance169',
    './app-photo-inspection.js?v=20261228-maintenance182',
    './app-photo-quick-controls.js?v=20261228-maintenance182',
    './app-photo-comparison-tools.js?v=20261226-maintenance170',
    './app-photo-shape-edit.js?v=20261226-maintenance169',
    './app-photo-path-assist.js?v=20261227-maintenance172',
    './app-photo-tool-finder.js?v=20261228-maintenance182',
    './app-photo-inspection-pairs.js?v=20261227-maintenance172',
    './app-photo-transform-marks.js?v=20261226-maintenance169',
    './app-photo-detail-sheet.js?v=20261226-maintenance170',
    './app-photo-route-tools.js?v=20261226-maintenance170',
    './app-photo-review-notes.js?v=20261226-maintenance170',
    './app-photo-path-edit.js?v=20261227-maintenance175',
    './app-photo-pivot.js?v=20261226-maintenance170',
    './app-photo-sync-draw.js?v=20261227-maintenance172',
    './app-photo-construction.js?v=20261227-maintenance179',
    './app-photo-sync-edit.js?v=20261227-maintenance172',
    './app-photo-line-style.js?v=20261227-maintenance172',
    './app-photo-live-links.js?v=20261227-maintenance175',
    './app-photo-edit-studio.js?v=20261228-maintenance182',
    './app-photo-layer-tools.js?v=20261227-maintenance178',
    './app-photo-drawing-drafts.js?v=20261227-maintenance175',
    './app-photo-linked-geometry.js?v=20261228-maintenance182',
    './app-photo-circle-measure.js?v=20261227-maintenance175',
    './app-photo-lens-marks.js?v=20261228-maintenance182',
    './app-photo-edit-workshop.js?v=20261227-maintenance178',
    './app-photo-edit-protection.js?v=20261227-maintenance178',
    './app-photo-gap-guides.js?v=20261227-maintenance178',
    './app-photo-path-pattern.js?v=20261228-maintenance180',
    './app-photo-connectors.js?v=20261228-maintenance182',
    './app-photo-text-replace.js?v=20261227-maintenance178',
    './app-photo-guidance.js?v=20261228-maintenance182',
    './app-photo-motion.js?v=20261228-maintenance182',
    './app-photo-drafting.js?v=20261228-maintenance182',
    './app-photo-renumber.js?v=20261228-maintenance180',
    './app-photo-lens-edit.js?v=20261228-maintenance182',
    './app-photo-margins.js?v=20261228-maintenance182',
    './app-photo-sheet-guides.js?v=20261228-maintenance182',
    './app-photo-fine-edit.js?v=20261228-maintenance182',
    './app-photo-linked-preview.js?v=20261228-maintenance182',
    './app-photo-output-check.js?v=20261228-maintenance182',
    './app-boot.js?v=20261229-maintenance189',
    './app-shift-notebook-core.js?v=20261229-maintenance184',
    './app-photo-manager.js?v=20261228-maintenance182',
    './app-shift-photo-camera.js?v=20260906-avatar-stage72',
    './app-shift-photo-reveal.js?v=20260906-avatar-stage72',
    './app-shift-avatar-conversation.js?v=20260906-avatar-stage72'
];

self.addEventListener('install', event => {
    event.waitUntil((async () => {
        const cache = await caches.open(CACHE_NAME);
        const requests = SHELL_FILES.map(path => new Request(new URL(path, self.registration.scope), { cache: 'reload' }));
        await cache.addAll(requests);
    })());
});

self.addEventListener('message', event => {
    if (event.data?.type === 'MAINTENANCE_GET_VERSION') {
        event.ports?.[0]?.postMessage({ type: 'MAINTENANCE_VERSION', build: APP_BUILD });
        return;
    }
    if (event.data?.type === 'maintenance-image-gc-clients-v1') {
        event.waitUntil((async () => {
            const reply = event.ports?.[0];
            if (!reply) return;
            const windows = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
            const sourceId = event.source?.id;
            reply.postMessage({
                type: 'maintenance-image-gc-clients-v1',
                sourceFound: !!sourceId && windows.some(client => client.id === sourceId),
                otherCount: windows.filter(client => client.id !== sourceId).length
            });
        })());
        return;
    }
    if (event.data?.type !== 'MAINTENANCE_ACTIVATE_UPDATE') return;
    event.waitUntil((async () => {
        const windows = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
        const scope = new URL(self.registration.scope);
        const appWindows = windows.filter(client => {
            // Unknown clients remain blockers; other apps hosted below this scope do not.
            if (!client.url) return true;
            try {
                const url = new URL(client.url);
                return url.origin === scope.origin && [scope.pathname, scope.pathname + 'index.html'].includes(url.pathname);
            } catch (_) { return true; }
        });
        if (appWindows.some(client => client.id !== event.source?.id)) {
            event.source?.postMessage({ type: 'MAINTENANCE_UPDATE_OTHER_TABS' });
            return;
        }
        await self.skipWaiting();
    })());
});

self.addEventListener('activate', event => {
    event.waitUntil((async () => {
        const keys = await caches.keys();
        // A page loaded before the update can still ask for its versioned lazy
        // modules. Retain one previous shell until the next deployment.
        const previous = keys.filter(key => key.startsWith(CACHE_PREFIX) && key !== CACHE_NAME)
            .pop();
        await Promise.all(keys.filter(key => key.startsWith(CACHE_PREFIX) && key !== CACHE_NAME && key !== previous)
            .map(key => caches.delete(key)));
        await self.clients.claim();
    })());
});

self.addEventListener('fetch', event => {
    const request = event.request;
    if (request.method !== 'GET' || request.headers.has('Range')) return;
    const url = new URL(request.url);
    const scope = new URL(self.registration.scope);
    if (url.protocol !== scope.protocol || url.origin !== scope.origin || !url.pathname.startsWith(scope.pathname)) return;
    const relativePath = decodeURIComponent(url.pathname.slice(scope.pathname.length));
    const isAppPage = relativePath === '' || relativePath === 'index.html';
    const isStatic = (!relativePath.includes('/') || relativePath.startsWith('assets/'))
        && /\.(?:js|mjs|css|png|jpe?g|svg|webp|woff2?|ttf|otf|wasm|gz|html)$/i.test(relativePath);
    if (!isAppPage && !isStatic && relativePath !== 'docs/parts-inventory.html') return;
    const versionedCode = /\.(?:js|mjs|css)$/i.test(relativePath) && url.searchParams.has('v');

    event.respondWith((async () => {
        const cache = await caches.open(CACHE_NAME);
        if (versionedCode) {
            const cached = await cache.match(request) || await caches.match?.(request);
            if (cached) return cached;
        }
        try {
            const response = await fetch(request);
            if (response.ok && response.type === 'basic') {
                event.waitUntil(cache.put(request, response.clone()).catch(() => {}));
            }
            return response;
        } catch (error) {
            const cached = await cache.match(request);
            if (cached) return cached;
            if (isAppPage) {
                const fallback = await cache.match(new URL('./index.html', self.registration.scope));
                if (fallback) return fallback;
            }
            return Response.error();
        }
    })());
});
