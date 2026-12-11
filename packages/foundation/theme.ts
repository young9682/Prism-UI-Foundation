export const palettes = {
  graphite: 'Prism Graphite',
  cloud: 'Cloud Light',
  sage: 'Sage Studio',
  midnight: 'Midnight Terminal'
} as const;

export type Palette = keyof typeof palettes;
export const visualStyles = {
  swiss: { name: 'Swiss International', zh: '瑞士国际主义', description: 'Follow the date column down the asymmetric grid to the ruled timetable.' },
  romanticism: { name: 'Romanticism', zh: '浪漫主义', description: 'A sweep of italic type meets a close, shadowed crop of the optical bench.' },
  naturalism: { name: 'Naturalism', zh: '自然主义', description: 'The full workbench and its caption lead into a field note beside the photograph.' },
  modernism: { name: 'Modernism', zh: '现代主义', description: 'The invitation, booking details and sessions each occupy a distinct rectangular module.' },
  classicism: { name: 'Classicism', zh: '古典主义', description: 'A centered serif invitation, oval photograph and paired rules share one axis.' },
  'art-deco': { name: 'Art Deco', zh: '装饰艺术', description: 'Stepped corners, parallel rules and widely spaced capitals frame the invitation.' }
} as const;

export type VisualStyle = keyof typeof visualStyles;
export function resolveStyle(input: unknown, fallback: VisualStyle = 'swiss'): VisualStyle {
  return typeof input === 'string' && Object.hasOwn(visualStyles, input) ? input as VisualStyle : fallback;
}

export type Mode = 'dark' | 'light';
export type Tone = 'brand' | 'good' | 'warn' | 'alert' | 'quiet';
export function percent(value: number): number {
  return Number.isFinite(value) ? Math.min(100, Math.max(0, value)) : 0;
}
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
    const url = new URL(location.href);
    if (!url.searchParams.has('palette') && !url.searchParams.has('mode')) return;
    try { history.replaceState(history.state, '', appearanceURL(url, next)); } catch { /* File URLs may limit history changes. */ }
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
