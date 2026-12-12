import { appearanceURL, connect, fillPresetOptions, palettes, resolvePreset } from '@prism-ui/foundation/theme';

export const theme = connect(document.documentElement);
export function onAppearance(notify: () => void) {
  document.documentElement.addEventListener('prism:appearance', notify);
  return () => document.documentElement.removeEventListener('prism:appearance', notify);
}
export function onRoute(notify: () => void) {
  window.addEventListener('hashchange', notify);
  return () => window.removeEventListener('hashchange', notify);
}
const links = [
  ['Dashboard', '../../../index.html?from=templates', 'dashboard'],
  ['Service registry', '../react/index.html#data', 'data'],
  ['Service detail', '../react/index.html#detail/api-gateway', 'detail'],
  ['Team workspace', '../vue/index.html#workspace', 'workspace'],
  ['Settings', '../vue/index.html#settings', 'settings'],
  ['Account', '../vue/index.html#authentication', 'authentication']
] as const;

export function mountShell(defaultRoute: string) {
  const sidebar = document.querySelector<HTMLElement>('#rail')!;
  sidebar.innerHTML = `<header><img src="../../../demo/mark.svg" width="30" height="30" alt=""><strong>CloudOps</strong></header>
    <nav aria-label="Workspace pages"></nav>
    <div class="rail-tools"><label for="preset">Preset</label><select class="pr-field" id="preset"></select>
      <label for="palette">Palette</label><select class="pr-field" id="palette"></select>
      <button type="button" class="pr-control" id="mode"></button><a id="back-to-studio">← Design System Studio</a></div>`;
  const nav = sidebar.querySelector('nav')!;
  const anchors = links.map(([name]) => {
    const a = document.createElement('a'); a.textContent = name; nav.append(a); return a;
  });
  const preset = sidebar.querySelector<HTMLSelectElement>('#preset')!;
  fillPresetOptions(preset);
  preset.addEventListener('change', () => theme.set({ preset: resolvePreset(preset.value) }));
  const palette = sidebar.querySelector<HTMLSelectElement>('#palette')!;
  for (const [key, label] of Object.entries(palettes)) palette.add(new Option(label, key));
  const mode = sidebar.querySelector<HTMLButtonElement>('#mode')!;
  palette.addEventListener('change', () => theme.set({ palette: palette.value as keyof typeof palettes }));
  mode.addEventListener('click', () => theme.set({ mode: theme.current.mode === 'dark' ? 'light' : 'dark' }));
  function reflect() {
    const route = location.hash.slice(1).split('/')[0] || defaultRoute;
    sidebar.querySelector<HTMLAnchorElement>('#back-to-studio')!.href = appearanceURL(new URL('../../../studio/index.html#templates', location.href), theme.current).href;
    anchors.forEach((a, i) => {
      const [, path, key] = links[i];
      const url = appearanceURL(new URL(path, location.href), theme.current);
      const sameApp = url.pathname === location.pathname || url.pathname === location.pathname + 'index.html';
      if (key === 'detail' && route === 'detail') url.hash = location.hash;
      a.href = sameApp ? url.hash : url.href;
      if (key === route) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });
    preset.value = theme.current.preset ?? 'standard';
    palette.value = theme.current.palette;
    mode.textContent = theme.current.mode === 'dark' ? 'Use light mode' : 'Use dark mode';
  }
  reflect();
  onAppearance(reflect);
  onRoute(() => {
    reflect();
    requestAnimationFrame(() => document.getElementById('content')?.focus({ preventScroll: false }));
  });
}

// Keep each comparison pane independent from the standalone app and its neighbour.
const sessionPrefix = document.documentElement.dataset.embedded === 'collection'
  ? 'prism.examples.gallery.' + (new URLSearchParams(location.search).get('slot') === 'b' ? 'b.' : 'a.')
  : 'prism.examples.';
export function readSession<T>(key: string, fallback: T, valid: (value: unknown) => value is T): T {
  try {
    const value: unknown = JSON.parse(sessionStorage.getItem(sessionPrefix + key) || 'null');
    return valid(value) ? value : fallback;
  } catch { return fallback; }
}
export function writeSession(key: string, value: unknown) {
  try { sessionStorage.setItem(sessionPrefix + key, JSON.stringify(value)); } catch { /* The current view still works in memory. */ }
}
