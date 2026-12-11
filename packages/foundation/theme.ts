export const palettes = {
  graphite: 'Prism Graphite',
  cloud: 'Cloud Light',
  sage: 'Sage Studio',
  midnight: 'Midnight Terminal'
} as const;

export type Palette = keyof typeof palettes;
export type Mode = 'dark' | 'light';
export type Appearance = Readonly<{ palette: Palette; mode: Mode }>;
type Candidate = { palette?: unknown; mode?: unknown };
export const defaults: Appearance = Object.freeze({ palette: 'graphite', mode: 'dark' });

export function resolveAppearance(input: Candidate | null, fallback: Appearance = defaults): Appearance {
  const palette = input?.palette;
  const mode = input?.mode;
  return Object.freeze({
    palette: typeof palette === 'string' && Object.hasOwn(palettes, palette) ? palette as Palette : fallback.palette,
    mode: mode === 'light' || mode === 'dark' ? mode : fallback.mode
  });
}

export function applyAppearance(root: HTMLElement, appearance: Appearance): void {
  root.dataset.palette = appearance.palette;
  root.dataset.theme = appearance.mode;
}

const preferenceKey = 'prism.appearance.v1';
const legacyKey = 'prism.graphite.mode';
function preference(): Appearance {
  try {
    const legacy = resolveAppearance({ mode: localStorage.getItem(legacyKey) });
    const saved = localStorage.getItem(preferenceKey);
    if (saved === null) return legacy;
    try { return resolveAppearance(JSON.parse(saved), legacy); } catch { return legacy; }
  } catch { return defaults; }
}

export function appearanceURL(url: URL, appearance: Appearance): URL {
  const result = new URL(url.href);
  result.searchParams.set('palette', appearance.palette);
  result.searchParams.set('mode', appearance.mode);
  return result;
}

/** Bind an independent appearance to a browser document. Embedded previews use persistent=false. */
export function connect(root: HTMLElement, persistent = true) {
  const params = new URLSearchParams(location.search);
  let current = resolveAppearance({ palette: params.get('palette'), mode: params.get('mode') }, persistent ? preference() : defaults);
  applyAppearance(root, current);
  function update(next: Appearance) {
    if (current.palette === next.palette && current.mode === next.mode) return;
    current = next;
    applyAppearance(root, current);
    root.dispatchEvent(new CustomEvent('prism:appearance', { detail: current }));
  }
  function syncURL(next: Appearance) {
    if (!params.has('palette') && !params.has('mode')) return;
    try { history.replaceState(history.state, '', appearanceURL(new URL(location.href), next)); } catch { /* File URLs may limit history changes. */ }
  }
  function onStorage(event: StorageEvent) {
    if (event.key === null || event.key === preferenceKey || event.key === legacyKey) {
      const next = preference();
      syncURL(next);
      update(next);
    }
  }
  if (persistent) window.addEventListener('storage', onStorage);
  return {
    get current(): Appearance { return current; },
    set(input: Partial<Appearance>): void {
      const next = resolveAppearance(input, current);
      if (persistent) {
        try { localStorage.setItem(preferenceKey, JSON.stringify(next)); } catch { /* Optional on local files. */ }
        syncURL(next);
      }
      update(next);
    },
    dispose(): void { window.removeEventListener('storage', onStorage); }
  };
}
