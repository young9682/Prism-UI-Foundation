export const palettes = {
  graphite: 'Graphite',
  cloud: 'Cloud Light',
  sage: 'Sage Studio',
  midnight: 'Midnight Terminal',
  kiln: 'Kiln',
  signal: 'Signal',
  twilight: 'After Dark',
  malachite: 'Malachite'
} as const;

export type Palette = keyof typeof palettes;
export const visualStyles = {
  standard: { name: 'Standard', zh: '标准', description: 'Original CloudOps surfaces, rounded panels and compact controls in light and dark.' },
  swiss: { name: 'Swiss International', zh: '瑞士国际主义', description: 'Follow the date column down the asymmetric grid to the ruled timetable.' },
  romanticism: { name: 'Romanticism', zh: '浪漫主义', description: 'A sweep of italic type meets a close, shadowed crop of the optical bench.' },
  naturalism: { name: 'Naturalism', zh: '自然主义', description: 'The full workbench and its caption lead into a field note beside the photograph.' },
  modernism: { name: 'Modernism', zh: '现代主义', description: 'The invitation, booking details and sessions each occupy a distinct rectangular module.' },
  classicism: { name: 'Classicism', zh: '古典主义', description: 'A centered serif invitation, oval photograph and paired rules share one axis.' },
  'art-deco': { name: 'Art Deco', zh: '装饰艺术', description: 'Stepped corners, parallel rules and widely spaced capitals frame the invitation.' },
  'wabi-sabi': { name: 'Wabi-sabi', zh: '日式侘寂', description: 'A small seal and an offset print leave a quiet margin around the invitation.' },
  bauhaus: { name: 'Bauhaus', zh: '包豪斯', description: 'A disc, a triangle and a solid date block anchor a geometric poster.' },
  optical: { name: 'Optical Futurism', zh: '光学未来主义', description: 'A spectral beam crosses a calibrated image. Session markers follow the selected time.' },
  'art-nouveau': { name: 'Art Nouveau', zh: '新艺术运动', description: 'An arched photograph and curling iris stems frame a flowing serif title.' }
} as const;

export type VisualStyle = keyof typeof visualStyles;
export function resolveStyle(input: unknown, fallback: VisualStyle = 'swiss'): VisualStyle {
  return typeof input === 'string' && Object.hasOwn(visualStyles, input) ? input as VisualStyle : fallback;
}

export type Mode = 'dark' | 'light';
// Preset IDs are independent of the editorial style keys used by existing links.
export const presets = {
  standard: { style: 'standard', palette: 'graphite', mode: 'dark' },
  cobalt: { style: 'swiss', palette: 'cloud', mode: 'light' },
  dusk: { style: 'romanticism', palette: 'graphite', mode: 'dark' },
  fern: { style: 'naturalism', palette: 'sage', mode: 'light' },
  slate: { style: 'modernism', palette: 'graphite', mode: 'dark' },
  ivory: { style: 'classicism', palette: 'cloud', mode: 'light' },
  gilt: { style: 'art-deco', palette: 'midnight', mode: 'dark' },
  clay: { style: 'wabi-sabi', palette: 'kiln', mode: 'light' },
  signal: { style: 'bauhaus', palette: 'signal', mode: 'light' },
  spectrum: { style: 'optical', palette: 'twilight', mode: 'dark' },
  iris: { style: 'art-nouveau', palette: 'malachite', mode: 'dark' }
} as const satisfies Record<string, { style: VisualStyle; palette: Palette; mode: Mode }>;
export type Preset = keyof typeof presets;
export function resolvePreset(value: unknown, fallback: Preset = 'standard'): Preset {
  return typeof value === 'string' && Object.hasOwn(presets, value) ? value as Preset : fallback;
}

export function fillPresetOptions(select: HTMLSelectElement): void {
  for (const [id, preset] of Object.entries(presets)) {
    select.add(new Option(id + ' · ' + visualStyles[preset.style].zh, id));
  }
}

export type Tone = 'brand' | 'good' | 'warn' | 'alert' | 'quiet';
export function percent(value: number): number {
  return Number.isFinite(value) ? Math.min(100, Math.max(0, value)) : 0;
}
export type Appearance = Readonly<{ palette: Palette; mode: Mode; preset?: Preset }>;
type Candidate = { palette?: unknown; mode?: unknown; preset?: unknown };
export const defaults: Appearance = Object.freeze({ preset: 'standard', palette: 'graphite', mode: 'dark' });

export function resolveAppearance(input: Candidate | null, fallback: Appearance = defaults): Appearance {
  const preset = resolvePreset(input?.preset, fallback.preset);
  // Selecting a preset restores its pairing. Editing just the mode or palette keeps the composition.
  const base = preset === input?.preset ? presets[preset] : fallback;
  const palette = input?.palette;
  const mode = input?.mode;
  return Object.freeze({
    preset,
    palette: typeof palette === 'string' && Object.hasOwn(palettes, palette) ? palette as Palette : base.palette,
    mode: mode === 'light' || mode === 'dark' ? mode : base.mode
  });
}

export function applyAppearance(root: HTMLElement, appearance: Appearance): void {
  root.dataset.preset = appearance.preset ?? 'standard';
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
  result.searchParams.set('preset', appearance.preset ?? 'standard');
  result.searchParams.set('palette', appearance.palette);
  result.searchParams.set('mode', appearance.mode);
  return result;
}

/** Bind an independent appearance to a browser document. Embedded previews use persistent=false. */
export function connect(root: HTMLElement, persistent = true) {
  // The two collection frames must never overwrite one another or the user's saved theme.
  const preview = parent !== window && new URLSearchParams(location.search).get('embed') === 'collection';
  if (preview) {
    persistent = false;
    root.dataset.embedded = 'collection';
  }
  function readAppearance() {
    const params = new URLSearchParams(location.search);
    const saved = persistent ? preference() : defaults;
    const preset = params.has('preset') ? resolvePreset(params.get('preset')) :
      params.has('palette') && params.has('mode') ? 'standard' : undefined;
    return resolveAppearance({ preset, palette: params.get('palette'), mode: params.get('mode') }, saved);
  }
  let current = readAppearance();
  applyAppearance(root, current);
  function update(next: Appearance) {
    if (current.preset === next.preset && current.palette === next.palette && current.mode === next.mode) return;
    current = next;
    applyAppearance(root, current);
    root.dispatchEvent(new CustomEvent('prism:appearance', { detail: current }));
  }
  function syncURL(next: Appearance) {
    const url = new URL(location.href);
    if (!url.searchParams.has('preset') && !url.searchParams.has('palette') && !url.searchParams.has('mode')) return;
    try { history.replaceState(history.state, '', appearanceURL(url, next)); } catch { /* File URLs may limit history changes. */ }
  }
  function onStorage(event: StorageEvent) {
    if (event.key === null || event.key === preferenceKey || event.key === legacyKey) {
      // Reapply this tab's URL overrides without rewriting its address.
      update(readAppearance());
    }
  }
  function onHistory() {
    update(readAppearance());
  }
  function onPreview(event: MessageEvent) {
    const trusted = location.protocol === 'file:' ? ['null', 'file://'].includes(event.origin) : event.origin === location.origin;
    if (event.source !== parent || !trusted || event.data?.type !== 'lv:preview') return;
    update(resolveAppearance({ preset: resolvePreset(event.data.preset), mode: event.data.mode }));
  }
  if (preview) window.addEventListener('message', onPreview);
  if (persistent) {
    window.addEventListener('storage', onStorage);
    window.addEventListener('popstate', onHistory);
  }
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
    dispose(): void {
      if (preview) window.removeEventListener('message', onPreview);
      window.removeEventListener('storage', onStorage);
      window.removeEventListener('popstate', onHistory);
    }
  };
}
