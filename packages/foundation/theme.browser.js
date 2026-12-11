/* Generated from theme.ts by pnpm build. */
var PrismTheme = (() => {
  const exports = {};
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.defaults = exports.visualStyles = exports.palettes = void 0;
exports.resolveStyle = resolveStyle;
exports.percent = percent;
exports.resolveAppearance = resolveAppearance;
exports.applyAppearance = applyAppearance;
exports.appearanceURL = appearanceURL;
exports.connect = connect;
exports.palettes = {
    graphite: 'Prism Graphite',
    cloud: 'Cloud Light',
    sage: 'Sage Studio',
    midnight: 'Midnight Terminal'
};
exports.visualStyles = {
    swiss: { name: 'Swiss International', zh: '瑞士国际主义', description: 'Follow the date column down the asymmetric grid to the ruled timetable.' },
    romanticism: { name: 'Romanticism', zh: '浪漫主义', description: 'A sweep of italic type meets a close, shadowed crop of the optical bench.' },
    naturalism: { name: 'Naturalism', zh: '自然主义', description: 'The full workbench and its caption lead into a field note beside the photograph.' },
    modernism: { name: 'Modernism', zh: '现代主义', description: 'The invitation, booking details and sessions each occupy a distinct rectangular module.' },
    classicism: { name: 'Classicism', zh: '古典主义', description: 'A centered serif invitation, oval photograph and paired rules share one axis.' },
    'art-deco': { name: 'Art Deco', zh: '装饰艺术', description: 'Stepped corners, parallel rules and widely spaced capitals frame the invitation.' }
};
function resolveStyle(input, fallback = 'swiss') {
    return typeof input === 'string' && Object.hasOwn(exports.visualStyles, input) ? input : fallback;
}
function percent(value) {
    return Number.isFinite(value) ? Math.min(100, Math.max(0, value)) : 0;
}
exports.defaults = Object.freeze({ palette: 'graphite', mode: 'dark' });
function resolveAppearance(input, fallback = exports.defaults) {
    const palette = input?.palette;
    const mode = input?.mode;
    return Object.freeze({
        palette: typeof palette === 'string' && Object.hasOwn(exports.palettes, palette) ? palette : fallback.palette,
        mode: mode === 'light' || mode === 'dark' ? mode : fallback.mode
    });
}
function applyAppearance(root, appearance) {
    root.dataset.palette = appearance.palette;
    root.dataset.theme = appearance.mode;
}
const preferenceKey = 'prism.appearance.v1';
const legacyKey = 'prism.graphite.mode';
function preference() {
    try {
        const legacy = resolveAppearance({ mode: localStorage.getItem(legacyKey) });
        const saved = localStorage.getItem(preferenceKey);
        if (saved === null)
            return legacy;
        try {
            return resolveAppearance(JSON.parse(saved), legacy);
        }
        catch {
            return legacy;
        }
    }
    catch {
        return exports.defaults;
    }
}
function appearanceURL(url, appearance) {
    const result = new URL(url.href);
    result.searchParams.set('palette', appearance.palette);
    result.searchParams.set('mode', appearance.mode);
    return result;
}
/** Bind an independent appearance to a browser document. Embedded previews use persistent=false. */
function connect(root, persistent = true) {
    const params = new URLSearchParams(location.search);
    let current = resolveAppearance({ palette: params.get('palette'), mode: params.get('mode') }, persistent ? preference() : exports.defaults);
    applyAppearance(root, current);
    function update(next) {
        if (current.palette === next.palette && current.mode === next.mode)
            return;
        current = next;
        applyAppearance(root, current);
        root.dispatchEvent(new CustomEvent('prism:appearance', { detail: current }));
    }
    function syncURL(next) {
        const url = new URL(location.href);
        if (!url.searchParams.has('palette') && !url.searchParams.has('mode'))
            return;
        try {
            history.replaceState(history.state, '', appearanceURL(url, next));
        }
        catch { /* File URLs may limit history changes. */ }
    }
    function onStorage(event) {
        if (event.key === null || event.key === preferenceKey || event.key === legacyKey) {
            const next = preference();
            syncURL(next);
            update(next);
        }
    }
    if (persistent)
        window.addEventListener('storage', onStorage);
    return {
        get current() { return current; },
        set(input) {
            const next = resolveAppearance(input, current);
            if (persistent) {
                try {
                    localStorage.setItem(preferenceKey, JSON.stringify(next));
                }
                catch { /* Optional on local files. */ }
                syncURL(next);
            }
            update(next);
        },
        dispose() { window.removeEventListener('storage', onStorage); }
    };
}

  return exports;
})();
