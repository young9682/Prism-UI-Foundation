function createDashboardPreview() {
  const stage = document.getElementById('stage');
  const box = document.getElementById('frame-box');
  const frame = document.getElementById('dashboard-frame');
  const composition = document.getElementById('composition');
  const readout = document.getElementById('frame-alignment');
  const devices = document.querySelectorAll('[data-width]');
  const deviceHeights = { 1280: 800, 820: 1180, 390: 844 };
  const file = location.protocol === 'file:';
  let device = 'fit';
  let mounted = false;

  function restore() {
    const params = new URLSearchParams(location.search);
    const layout = history.state?.layout ?? params.get('layout');
    const width = history.state?.width ?? params.get('width');
    composition.value = [...composition.options].some(option => option.value === layout) ? layout : 'balanced';
    device = Object.hasOwn(deviceHeights, width) ? width : 'fit';
    devices.forEach(item => item.setAttribute('aria-pressed', item.dataset.width === device));
    configure();
    sizeFrame();
  }
  function save() {
    const url = new URL(location.href);
    url.searchParams.set('layout', composition.value);
    url.searchParams.set('width', device);
    try {
      history.replaceState(history.state, '', url);
    } catch {
      // Some browsers only allow changes to the fragment of a local file.
      history.replaceState({ ...history.state, layout: composition.value, width: device }, '');
    }
  }

  function dashboardURL() {
    const url = PrismTheme.appearanceURL(new URL('../index.html', location.href), studioTheme.current);
    if (composition.value !== 'balanced') url.searchParams.set('layout', composition.value);
    if (device !== 'fit' || composition.value !== 'balanced') {
      url.searchParams.set('from', 'layouts');
      url.searchParams.set('width', device);
    }
    return url;
  }
  function send(type, data = {}) {
    if (mounted) frame.contentWindow.postMessage({ type, ...data }, file ? '*' : location.origin);
  }
  function configure() {
    document.getElementById('dashboard-link').href = dashboardURL();
    send('prism:configure', { ...studioTheme.current, layout: composition.value });
  }
  function sizeFrame() {
    const available = stage.clientWidth;
    if (!mounted || !available) return;
    const width = device === 'fit' ? Math.max(320, available) : Number(device);
    const height = deviceHeights[device] ?? (width < 560 ? 700 : 760);
    const scale = Math.min(1, available / width);
    frame.style.width = width + 'px';
    frame.style.height = height + 'px';
    frame.style.transform = 'scale(' + scale + ')';
    box.style.width = width * scale + 'px';
    box.style.height = height * scale + 'px';
    document.getElementById('frame-size').textContent = width + ' × ' + height + ' px · ' + Math.round(100 * scale) + '%';
  }
  function open() {
    if (!mounted) {
      const url = dashboardURL();
      url.searchParams.set('embed', 'studio');
      mounted = true;
      frame.src = url;
    }
    sizeFrame();
  }
  devices.forEach(button => button.addEventListener('click', () => {
    device = button.dataset.width;
    devices.forEach(item => item.setAttribute('aria-pressed', item === button));
    save();
    configure();
    sizeFrame();
  }));
  composition.addEventListener('change', () => {
    save();
    configure();
  });
  document.getElementById('inspect-capacity').addEventListener('click', () => send('prism:inspect-capacity'));
  window.addEventListener('message', event => {
    const localOrigin = file ? ['null', 'file://'].includes(event.origin) : event.origin === location.origin;
    if (!mounted || event.source !== frame.contentWindow || !localOrigin || !event.data) return;
    if (event.data.type === 'prism:ready') {
      document.getElementById('inspect-capacity').disabled = false;
      configure();
    }
    if (event.data.type === 'prism:geometry') {
      const { sideBySide, edgeGap, singleColumn } = event.data;
      readout.textContent = singleColumn ? 'Single-column layout' : sideBySide ?
        'Table / capacity edge difference · ' + edgeGap + ' px' : 'Full-width capacity panel';
    }
  });
  new ResizeObserver(sizeFrame).observe(stage);
  window.addEventListener('popstate', restore);
  restore();
  return { open, configure };
}
