function createStyleLab(theme) {
  const id = name => document.getElementById(name);
  const styles = PrismTheme.visualStyles;
  const { presets } = PrismTheme;
  const names = Object.fromEntries(Object.entries(presets).map(([id, item]) => [item.style, id]));
  const apply = id('apply-preset');
  const choices = id('style-choices');
  const other = id('compare-choice');
  const compare = id('compare-styles');
  const grayscale = id('grayscale-styles');
  const primary = id('style-primary');
  const secondary = id('style-secondary');
  let active, alternate, paired, gray, opened = false;
  const fileKey = 'prism.studio.visual-style';

  function read(url) {
    let params = url.searchParams;
    if (location.protocol === 'file:' && !['preset', 'style', 'compare', 'grayscale'].some(key => params.has(key))) {
      try { params = new URLSearchParams(sessionStorage.getItem(fileKey) || ''); } catch { /* Direct files can disable storage. */ }
    }
    active = params.has('style') ? PrismTheme.resolveStyle(params.get('style')) : presets[theme.current.preset].style;
    const requested = params.get('compare');
    paired = Boolean(requested && Object.hasOwn(styles, requested) && requested !== active);
    alternate = paired ? requested : active === 'swiss' ? 'romanticism' : 'swiss';
    gray = params.get('grayscale') === '1';
  }
  read(new URL(location.href));

  function save() {
    const url = PrismTheme.appearanceURL(new URL(location.href), theme.current);
    url.searchParams.set('style', active);
    if (paired) url.searchParams.set('compare', alternate); else url.searchParams.delete('compare');
    if (gray) url.searchParams.set('grayscale', '1'); else url.searchParams.delete('grayscale');
    if (location.protocol === 'file:') {
      try { sessionStorage.setItem(fileKey, url.search); } catch { /* Optional fallback. */ }
    }
    try { history.replaceState(history.state, '', url); } catch { /* Some browsers restrict local file URLs. */ }
    reflect();
  }

  for (const [key, style] of Object.entries(styles)) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'style-choice';
    button.dataset.choice = key;
    const name = document.createElement('strong');
    name.textContent = names[key];
    button.title = style.name;
    const translation = document.createElement('span');
    translation.lang = 'zh-Hans';
    translation.textContent = style.zh;
    button.append(name, translation);
    choices.append(button);
    other.add(new Option(names[key] + ' · ' + style.name + ' · ' + style.zh, key));
  }
  function applyPreset(key) {
    const next = presets[key].style;
    if (next === alternate) alternate = active;
    active = next;
    theme.set({ preset: key });
    save();
  }
  apply.addEventListener('click', () => applyPreset(names[active]));
  choices.addEventListener('click', event => {
    const button = event.target.closest('button[data-choice]');
    if (!button) return;
    const next = button.dataset.choice;
    if (next === alternate) alternate = active;
    active = next;
    save();
  });
  other.addEventListener('change', () => { alternate = other.value; save(); });
  compare.addEventListener('click', () => { paired = !paired; save(); });
  grayscale.addEventListener('click', () => { gray = !gray; save(); });

  function showEdition(frame, name) {
    const style = styles[name];
    frame.querySelector('h3').textContent = names[name] + ' · ' + style.name;
    frame.querySelector('p').textContent = style.description;
    const link = frame.querySelector('.open-edition');
    const url = PrismTheme.appearanceURL(new URL('../examples/open-day/index.html', location.href), theme.current);
    url.searchParams.set('style', name);
    if (paired) {
      url.searchParams.set('compare', alternate);
      if (name !== active) url.searchParams.set('primary', active);
    }
    if (gray) url.searchParams.set('grayscale', '1');
    link.href = url.href;
    link.setAttribute('aria-label', 'Open ' + style.name + ' page');
    let edition = frame.querySelector('pr-open-day');
    if (!edition) {
      edition = document.createElement('pr-open-day');
      frame.querySelector('.edition-slot').append(edition);
    }
    edition.dataset.style = name;
    edition.toggleAttribute('data-grayscale', gray);
  }
  function reflect() {
    if (!opened) return;
    apply.textContent = 'Use ' + names[active] + ' preset';
    for (const button of choices.children) button.setAttribute('aria-pressed', button.dataset.choice === active);
    for (const option of other.options) option.disabled = option.value === active;
    other.value = alternate;
    compare.setAttribute('aria-pressed', paired);
    grayscale.setAttribute('aria-pressed', gray);
    id('compare-options').hidden = !paired;
    id('style-frames').classList.toggle('comparing', paired);
    secondary.hidden = !paired;
    showEdition(primary, active);
    if (paired) showEdition(secondary, alternate);
  }
  window.addEventListener('popstate', () => { read(new URL(location.href)); reflect(); });
  return {
    applyPreset,
    open() { opened = true; reflect(); },
    updateAppearance() { if (opened && !id('styles').hidden) reflect(); }
  };
}
