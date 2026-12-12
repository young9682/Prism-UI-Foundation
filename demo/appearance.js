(() => {
  const root = document.documentElement;
  const layouts = ['balanced', 'wide-table', 'chart-first'];
  function setLayout(value) { root.dataset.layout = layouts.includes(value) ? value : 'balanced'; }
  setLayout(new URLSearchParams(location.search).get('layout'));

  const preset = document.getElementById('preset');
  PrismTheme.fillPresetOptions(preset);
  preset.addEventListener('change', () => dashboardTheme.set({ preset: preset.value }));
  const link = document.getElementById('studio-link');
  function reflect() {
    const state = dashboardTheme.current;
    preset.value = state.preset;
    const studio = PrismTheme.appearanceURL(new URL('./studio/index.html', location.href), state);
    if (root.dataset.layout !== 'balanced') {
      studio.searchParams.set('layout', root.dataset.layout);
      studio.hash = 'layouts';
    }
    const params = new URLSearchParams(location.search);
    if (params.get('from') === 'templates') studio.hash = 'templates';
    if (params.get('from') === 'layouts') {
      studio.hash = 'layouts';
      studio.searchParams.set('width', params.get('width') || 'fit');
    }
    link.href = studio;
    document.querySelectorAll('[data-mode]').forEach(button => button.setAttribute('aria-pressed', button.dataset.mode === state.mode));
  }
  root.addEventListener('prism:appearance', reflect);
  document.querySelectorAll('[data-mode]').forEach(button => button.addEventListener('click', () => dashboardTheme.set({ mode: button.dataset.mode })));
  reflect();
  if (!embeddedStudio) return;

  const localFile = location.protocol === 'file:';
  const send = (type, data = {}) => parent.postMessage({ type, ...data }, localFile ? '*' : location.origin);
  const incidents = document.getElementById('incidents');
  const capacity = document.getElementById('capacity');
  function measure() {
    const table = incidents.getBoundingClientRect(), pool = capacity.getBoundingClientRect();
    send('prism:geometry', {
      sideBySide: pool.left >= table.right - 1 && Math.abs(pool.top - table.top) < 1,
      edgeGap: Math.round(Math.abs(pool.bottom - table.bottom)),
      singleColumn: matchMedia('(max-width: 740px)').matches
    });
  }
  window.addEventListener('message', event => {
    const trustedOrigin = localFile ? ['null', 'file://'].includes(event.origin) : event.origin === location.origin;
    if (event.source !== parent || !trustedOrigin || !event.data) return;
    if (event.data.type === 'prism:configure') {
      dashboardTheme.set({ preset: event.data.preset, palette: event.data.palette, mode: event.data.mode });
      setLayout(event.data.layout);
      requestAnimationFrame(measure);
    } else if (event.data.type === 'prism:inspect-capacity') {
      capacity.focus({ preventScroll: true });
      capacity.scrollIntoView({ block: 'end' });
    }
  });
  const observer = new ResizeObserver(measure);
  observer.observe(incidents);
  observer.observe(capacity);
  window.addEventListener('resize', measure);
  send('prism:ready');
})();
