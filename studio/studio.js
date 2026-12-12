(() => {
  const id = key => document.getElementById(key);
  const root = document.documentElement;
  const glyph = name => `<svg class="pr-icon" aria-hidden="true"><use href="#s-${name}"></use></svg>`;
  const descriptions = { graphite: 'Navy & periwinkle', cloud: 'Silver & slate blue', sage: 'Warm ivory & sage', midnight: 'Charcoal & jade',
    kiln: 'Linen & terracotta', signal: 'Ink & primaries', twilight: 'Lilac & cyan', malachite: 'Deep teal & apricot' };
  const core = ['bg', 'surface', 'text', 'accent', 'success', 'danger'];
  const all = Object.values(studioTokenGroups).flat();
  const style = () => getComputedStyle(root);
  const value = (styles, key) => styles.getPropertyValue('--pr-' + key).trim();
  const preview = createDashboardPreview();
  const styleLab = createStyleLab(studioTheme);
  const preset = id('preset');
  PrismTheme.fillPresetOptions(preset);
  preset.addEventListener('change', () => styleLab.applyPreset(preset.value));
  const choices = id('palettes');
  choices.innerHTML = Object.entries(PrismTheme.palettes).map(([key, label]) =>
    `<button type="button" class="palette-choice" data-family="${key}" aria-label="${label}">
      <span class="palette-art" data-palette="${key}" aria-hidden="true"><i></i><i></i><i></i></span>
      <span class="palette-label"><span><strong>${label}</strong><small>${descriptions[key]}</small></span><span class="selection-mark" aria-hidden="true">${glyph('check')}</span></span></button>`
  ).join('');
  choices.addEventListener('click', event => {
    const choice = event.target.closest('[data-family]');
    if (choice) studioTheme.set({ palette: choice.dataset.family });
  });
  document.querySelectorAll('[data-mode]').forEach(button => button.addEventListener('click', () => studioTheme.set({ mode: button.dataset.mode })));

  const group = id('token-group');
  const query = id('token-search');
  for (const name of Object.keys(studioTokenGroups)) group.add(new Option(name, name));
  const tokens = id('tokens');
  function renderTokens() {
    const needle = query.value.trim().toLowerCase();
    const list = group.value === 'all' ? all : group.value === 'core' ? core : studioTokenGroups[group.value];
    const styles = style();
    const shown = list.filter(key => ('--pr-' + key + ' ' + value(styles, key)).toLowerCase().includes(needle));
    const previous = tokens.contains(document.activeElement) ? document.activeElement.dataset.token : null;
    const cards = shown.map(key => {
      const swatch = document.createElement('button');
      const raw = value(styles, key);
      swatch.type = 'button';
      swatch.className = 'token';
      swatch.dataset.token = key;
      swatch.setAttribute('aria-label', 'Copy --pr-' + key);
      swatch.title = 'Copy var(--pr-' + key + ')';
      swatch.style.setProperty('--sample', raw);
      const texture = studioTokenGroups.Elevation.includes(key) ? ' elevation' : /transparent|\//.test(raw) ? ' translucent' : '';
      swatch.innerHTML = `<span class="token-sample${texture}" aria-hidden="true"></span><span class="token-info"><code class="token-name">--pr-${key}</code><span class="token-value"></span>${glyph('copy')}</span>`;
      swatch.querySelector('.token-value').textContent = raw;
      return swatch;
    });
    tokens.replaceChildren(...cards);
    if (previous) cards.find(card => card.dataset.token === previous)?.focus({ preventScroll: true });
    id('no-tokens').hidden = shown.length > 0;
    id('token-count').textContent = shown.length + ' / ' + all.length + ' tokens';
  }
  let previousGroup = null;
  let searching = false;
  query.addEventListener('input', () => {
    const active = Boolean(query.value.trim());
    if (active && !searching) {
      previousGroup = group.value;
      group.value = 'all';
    } else if (!active && previousGroup !== null) {
      group.value = previousGroup;
      previousGroup = null;
    }
    searching = active;
    renderTokens();
  });
  group.addEventListener('change', () => { previousGroup = null; renderTokens(); });
  tokens.addEventListener('click', async event => {
    const card = event.target.closest('[data-token]');
    if (!card) return;
    const text = 'var(--pr-' + card.dataset.token + ')';
    const manual = id('manual-copy');
    manual.hidden = true;
    let copied = false;
    try {
      await navigator.clipboard.writeText(text);
      copied = true;
    } catch {
      manual.value = text;
      manual.hidden = false;
      manual.focus();
      manual.select();
      try { copied = document.execCommand('copy'); } catch { /* Keep the selection available. */ }
      if (copied) { manual.hidden = true; card.focus({ preventScroll: true }); }
    }
    id('copy-feedback').textContent = copied ? 'Copied ' + text : 'Copy the selected CSS variable.';
  });

  const roles = [
    ['text-value', 'Metric value', 620], ['text-heading', 'Panel heading', 620], ['text-base', 'Body text', 400],
    ['text-sm', 'Control label', 500], ['text-xs', 'Caption', 400]
  ];
  const rootFontSize = Number.parseFloat(style().fontSize);
  const pixels = raw => raw.endsWith('rem') ? +(Number.parseFloat(raw) * rootFontSize).toFixed(2) + ' px' : raw;
  const styles = style();
  id('type-family').textContent = value(styles, 'font').split(',').slice(0, 2).map(name => name.trim().replaceAll('"', '')).join(' / ');
  id('type-scale').innerHTML = roles.map(([key, label, weight]) =>
    `<div title="--pr-${key}"><span style="font-size:var(--pr-${key});font-weight:${weight}">${label}</span><code>${pixels(value(styles, key))}</code></div>`
  ).join('');
  id('spacing').innerHTML = Array.from({ length: 6 }, (_, i) => {
    const key = 'space-' + (i + 1);
    return `<div class="space-step" title="--pr-${key}"><span class="space-pair" aria-hidden="true" style="--sample:var(--pr-${key})"><i></i><i></i></span><code>${pixels(value(styles, key))}</code></div>`;
  }).join('');
  const materials = [
    ['Control', 'radius-control', 'border-radius'], ['Panel', 'radius-panel', 'border-radius'], ['Pill', 'radius-pill', 'border-radius'],
    ['Border', 'line', 'border-top-color'], ['Surface', 'shadow', 'box-shadow'], ['Floating', 'float-shadow', 'box-shadow']
  ];
  function showMaterials() {
    const current = style();
    id('materials').innerHTML = materials.map(([label, key, property]) => {
      const raw = value(current, key);
      const size = property === 'box-shadow' ? raw.split(' ').slice(1, 3).join(' / ') :
        key === 'line' ? value(current, 'border-width') : pixels(raw);
      return `<div class="material" title="--pr-${key}: ${raw}"><i aria-hidden="true" data-kind="${key === 'line' ? 'border' : 'surface'}" style="${property}:var(--pr-${key})"></i><code>${label}</code><small>${size}</small></div>`;
    }).join('');
  }

  const draft = id('service-name');
  const service = id('service-title');
  const reset = id('reset-service');
  function resetState() { reset.disabled = draft.value === draft.defaultValue && service.textContent === draft.defaultValue; }
  draft.addEventListener('input', () => { draft.removeAttribute('aria-invalid'); draft.setCustomValidity(''); id('form-feedback').textContent = ''; resetState(); });
  id('service-form').addEventListener('submit', event => {
    event.preventDefault();
    const name = draft.value.trim();
    if (!name) { draft.setAttribute('aria-invalid', 'true'); draft.setCustomValidity('Enter a service name.'); draft.reportValidity(); return; }
    draft.value = name;
    service.textContent = name;
    id('form-feedback').textContent = 'Service card updated.';
    resetState();
  });
  reset.addEventListener('click', () => {
    draft.value = draft.defaultValue;
    draft.setCustomValidity('');
    draft.removeAttribute('aria-invalid');
    service.textContent = draft.defaultValue;
    id('form-feedback').textContent = 'Default service restored.';
    resetState();
  });
  resetState();
  const cpu = cloudOpsDemo.environments.production.resources[0];
  id('cpu-value').textContent = cpu + '%';
  id('cpu-meter').setAttribute('aria-valuenow', cpu);
  id('cpu-meter').firstElementChild.style.width = cpu + '%';
  const priority = id('priority');
  function showIncidents() {
    const labels = ['Critical', 'Major', 'Minor'], tones = ['alert', 'warn', 'quiet'];
    const rows = cloudOpsDemo.incidents('production', 24).filter(row => priority.value === 'all' || row.priority === Number(priority.value));
    id('service-rows').innerHTML = rows.map(row => `<tr><td>${row.name}</td><td>${row.duration} min</td><td><span class="pr-badge pr-tone-${tones[row.priority - 1]}"><i class="pr-dot"></i>P${row.priority} · ${labels[row.priority - 1]}</span></td></tr>`).join('');
    id('service-count').textContent = rows.length + ' resolved incidents';
  }
  priority.addEventListener('change', showIncidents);
  showIncidents();

  const tabs = [...document.querySelectorAll('[role="tab"]')];
  function switchView(name, push = false) {
    id('workspace').classList.toggle('gallery', name === 'templates');
    for (const tab of tabs) {
      const key = tab.getAttribute('aria-controls'), active = key === name;
      tab.setAttribute('aria-selected', active);
      tab.tabIndex = active ? 0 : -1;
      id(key).hidden = !active;
    }
    if (push && location.hash !== '#' + name) history.pushState(null, '', '#' + name);
    if (name === 'layouts') preview.open();
    if (name === 'styles') styleLab.open();
  }
  function restoreView() {
    const key = location.hash.slice(1);
    if (key === 'workspace') return;
    switchView(tabs.some(tab => tab.getAttribute('aria-controls') === key) ? key : 'foundations');
  }
  tabs.forEach((tab, index) => {
    tab.addEventListener('click', () => switchView(tab.getAttribute('aria-controls'), true));
    tab.addEventListener('keydown', event => {
      const next = { ArrowRight: (index + 1) % tabs.length, ArrowLeft: (index + tabs.length - 1) % tabs.length, Home: 0, End: tabs.length - 1 }[event.key];
      if (next === undefined) return;
      event.preventDefault(); tabs[next].focus(); tabs[next].click();
    });
  });
  window.addEventListener('popstate', restoreView);
  window.addEventListener('hashchange', restoreView);
  function reflect() {
    const { palette, mode } = studioTheme.current;
    preset.value = studioTheme.current.preset;
    id('collection-link').href = './collection.html?view=gallery&preset=' + preset.value;
    choices.querySelectorAll('[data-family]').forEach(choice => {
      choice.setAttribute('aria-pressed', choice.dataset.family === palette);
      choice.querySelector('.palette-art').dataset.theme = mode;
    });
    document.querySelectorAll('[data-mode]').forEach(button => button.setAttribute('aria-pressed', button.dataset.mode === mode));
    renderTokens();
    showMaterials();
    preview.configure();
    styleLab.updateAppearance();
  }
  root.addEventListener('prism:appearance', reflect);
  const templateLinks = [...document.querySelectorAll('a[data-template]')].map(link => [link, new URL(link.href)]);
  function reflectTemplateLinks() {
    const { palette, mode } = studioTheme.current;
    const key = studioTheme.current.preset;
    const pairing = PrismTheme.presets[key];
    const entry = './collection.html?preset=' + key + '&mode=' + mode + '&size=desktop';
    id('preview-edition').href = entry;
    id('compare-edition').href = entry + '&page=dashboard&focus=1&compare=' + (key === 'standard' ? 'spectrum' : 'standard');
    const sheet = key === 'standard' ? palette : 'preset-' + key;
    id('templates').style.setProperty('--previews', 'url("./previews/' + sheet + '-' + mode + '.png")');
    const note = id('thumbnail-note');
    note.hidden = key === 'standard' || palette === pairing.palette;
    note.textContent = 'Previews use ' + PrismTheme.palettes[pairing.palette] + '. Open a template to see your ' + PrismTheme.palettes[palette] + ' override.';
    for (const [link, url] of templateLinks) link.href = PrismTheme.appearanceURL(url, studioTheme.current).href;
  }
  if (location.protocol === 'file:') id('guide-link').href = '../docs/integration.md';
  root.addEventListener('prism:appearance', reflectTemplateLinks);
  reflectTemplateLinks();
  reflect();
  restoreView();
})();
