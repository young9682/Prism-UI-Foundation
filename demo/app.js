(() => {
  const byId = id => document.getElementById(id);
  const icon = name => `<svg class="pr-icon" aria-hidden="true"><use href="#i-${name}"></use></svg>`;
  const currency = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });
  const ageLabel = hours => hours < 24 ? hours + 'h ago' : Math.floor(hours / 24) + 'd ago';
  const priorityLabels = ['Critical', 'Major', 'Minor'];
  const priorityTones = ['alert', 'warn', 'quiet'];
  const badge = priority => `<span class="pr-badge pr-tone-${priorityTones[priority - 1]}"><i class="pr-dot"></i>P${priority}<span class="severity">${priorityLabels[priority - 1]}</span></span>`;
  const chart = createPerformanceChart(byId('plot'), byId('plot-svg'), byId('chart-tip'), byId('chart-reading'));
  let environment = 'production';
  let period = 24;
  let page = 1;
  const pageSize = 4;
  const activityRead = new Set();
  const visibleIncidents = () => cloudOpsDemo.incidents(environment, period);

  function applyTheme(mode, persist = false) {
    document.documentElement.dataset.theme = mode;
    document.querySelectorAll('[data-mode]').forEach(button => button.setAttribute('aria-pressed', button.dataset.mode === mode));
    if (persist) {
      try { localStorage.setItem('prism.graphite.mode', mode); } catch { /* Storage is optional. */ }
    }
  }
  applyTheme(document.documentElement.dataset.theme);
  document.querySelectorAll('[data-mode]').forEach(button => button.addEventListener('click', () => applyTheme(button.dataset.mode, true)));
  window.addEventListener('storage', event => {
    if (event.key === 'prism.graphite.mode') applyTheme(event.newValue === 'light' ? 'light' : 'dark');
  });

  const trend = (direction, value) => `<span class="trend">${icon(direction)}${value}</span><span>vs. last week</span>`;
  function renderSummary(model) {
    const cards = [
      ['Active incidents', '0', 'alert', 'alert', `<span class="trend">${icon('check')}${visibleIncidents().length} resolved</span><span>in this period</span>`],
      ['Overall system health', model.health, 'good', 'check', trend('up', model.healthChange)],
      ['Active instances', model.instances, 'warn', 'swap', trend('up', model.instanceChange)],
      ['Monthly cloud spend', currency.format(model.cost), 'brand', 'cloud', `Forecast <strong>${currency.format(model.forecast)}</strong>`]
    ];
    byId('summary').innerHTML = cards.map(([title, value, tone, glyph, note]) =>
      `<article class="pr-panel kpi"><div class="kpi-main"><span class="pr-icon-tile pr-tone-${tone}">${icon(glyph)}</span>
        <div><h2>${title}</h2><div class="kpi-value">${value}</div></div></div><div class="kpi-foot">${note}</div></article>`
    ).join('');
  }
  function renderResources(model) {
    const memoryHigh = model.resources[1] >= 85;
    const resources = [
      ['CPU usage', 'success', 'Headroom for traffic spikes'],
      ['Memory', memoryHigh ? 'danger' : 'success', memoryHigh ? 'Approaching memory limit' : 'Within memory budget'],
      ['Disk I/O', 'success', 'Within normal range'],
      ['Network I/O', model.resources[3] >= 70 ? 'warning' : 'success', 'Share of provisioned bandwidth']
    ];
    byId('resources').innerHTML = resources.map(([name, tone, note], index) => {
      const value = model.resources[index];
      return `<div class="resource"><div class="resource-label"><span>${name}</span><strong>${value}%</strong></div>
        <div class="pr-meter" role="meter" aria-label="${name}" aria-valuenow="${value}" aria-valuemin="0" aria-valuemax="100" style="--meter-fill:var(--pr-fill-${tone})"><span style="width:${value}%"></span></div><small>${note}</small></div>`;
    }).join('');
    const percent = Math.round(100 * model.used / model.allocated);
    byId('capacity-percent').textContent = percent + '%';
    const meter = byId('capacity-meter');
    meter.setAttribute('aria-valuenow', percent);
    meter.firstElementChild.style.width = percent + '%';
    const stats = [['Allocated', model.allocated], ['In use', model.used], ['Available', model.allocated - model.used]];
    byId('capacity-stats').innerHTML = stats.map(([name, count]) => `<div><dt>${name}</dt><dd>${count} instances</dd></div>`).join('');
  }
  function renderTable() {
    const incidents = visibleIncidents();
    const totalPages = Math.max(1, Math.ceil(incidents.length / pageSize));
    const first = (page - 1) * pageSize;
    const rows = incidents.slice(first, first + pageSize);
    byId('mttr').textContent = incidents.length ? Number((incidents.reduce((sum, row) => sum + row.duration, 0) / incidents.length).toFixed(2)) + ' min' : '—';
    byId('incident-rows').innerHTML = rows.map((row, i) =>
      `<tr><td><span class="service-name">${row.name}</span><span class="service-context">${row.context}</span></td>
        <td>${row.duration} min</td><td>${badge(row.priority)}</td><td><button class="pr-icon-button incident-action" data-row="${first + i}" aria-label="View ${row.name} incident">${icon('arrow')}</button></td></tr>`
    ).join('') || '<tr><td colspan="4">No resolved incidents in this period.</td></tr>';
    byId('row-range').textContent = incidents.length ? `${first + 1}–${first + rows.length} of ${incidents.length} incidents` : '0 incidents';
    const control = (target, content, label, extra, className = '') =>
      `<button type="button" class="pr-icon-button ${className}" data-page="${target}" aria-label="${label}" ${extra}>${content}</button>`;
    const numbers = Array.from({ length: totalPages }, (_, i) => control(i + 1, i + 1, 'Page ' + (i + 1), page === i + 1 ? 'aria-current="page"' : ''));
    byId('pages').innerHTML = [
      control(page - 1, icon('next'), 'Previous page', page === 1 ? 'disabled' : '', 'prev'),
      ...numbers, control(page + 1, icon('next'), 'Next page', page === totalPages ? 'disabled' : '')
    ].join('');
  }
  byId('pages').addEventListener('click', event => {
    const button = event.target.closest('button');
    if (!button || button.disabled) return;
    page = Number(button.dataset.page);
    renderTable();
    byId('pages').querySelector('[aria-current]').focus({ preventScroll: true });
  });
  function refresh() {
    page = 1;
    const model = cloudOpsDemo.environments[environment];
    byId('last-incident').textContent = 'Last incident ' + ageLabel(model.events[0][1]);
    byId('open-activity').classList.toggle('unread', !activityRead.has(environment));
    document.querySelectorAll('[data-env]').forEach(button => button.setAttribute('aria-pressed', button.dataset.env === environment));
    renderSummary(model);
    renderResources(model);
    renderTable();
    chart(environment, period);
  }
  document.querySelectorAll('[data-env]').forEach(button => button.addEventListener('click', () => {
    if (environment === button.dataset.env) return;
    environment = button.dataset.env;
    refresh();
  }));
  byId('period').addEventListener('change', event => { period = Number(event.target.value); refresh(); });

  const sidebar = byId('sidebar');
  const mobile = matchMedia('(max-width: 740px)');
  const railButton = byId('rail-toggle');
  const shell = byId('shell');
  function syncRail() {
    if (mobile.matches && sidebar.open && !sidebar.matches(':modal')) sidebar.close();
    if (!mobile.matches && sidebar.matches(':modal')) sidebar.close();
    if (!mobile.matches && !sidebar.open) sidebar.show();
    const expanded = mobile.matches || !shell.classList.contains('compact');
    const action = mobile.matches ? 'Close navigation' : expanded ? 'Collapse sidebar' : 'Expand sidebar';
    railButton.setAttribute('aria-expanded', expanded);
    railButton.setAttribute('aria-label', action);
    railButton.title = action;
    byId('menu-open').setAttribute('aria-expanded', sidebar.matches(':modal'));
  }
  mobile.addEventListener('change', syncRail);
  railButton.addEventListener('click', () => {
    if (mobile.matches) sidebar.close();
    else shell.classList.toggle('compact');
    syncRail();
  });
  byId('menu-open').addEventListener('click', () => { sidebar.showModal(); syncRail(); });
  sidebar.addEventListener('close', () => byId('menu-open').setAttribute('aria-expanded', sidebar.matches(':modal')));
  syncRail();

  const sections = [
    ['dashboard', 'Dashboard'], ['performance', 'Application performance'], ['infrastructure', 'Infrastructure'],
    ['incidents', 'Reliability & incidents'], ['capacity', 'Capacity']
  ];
  function setActiveSection() {
    const id = location.hash.slice(1) || 'dashboard';
    const navId = id === 'capacity' ? 'infrastructure' : id;
    for (const link of sidebar.querySelectorAll('nav a')) {
      if (link.hash === '#' + navId) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    }
  }
  function navigate(id) {
    if (sidebar.matches(':modal')) sidebar.close();
    location.hash = id;
    const section = byId(id);
    section.focus({ preventScroll: true });
    section.scrollIntoView({ block: 'start' });
    setActiveSection();
  }
  sidebar.querySelectorAll('a').forEach(link => link.addEventListener('click', event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    navigate(link.hash.slice(1));
  }));
  window.addEventListener('hashchange', setActiveSection);
  setActiveSection();

  const detail = byId('detail-dialog');
  const search = byId('search-dialog');
  function showIncident(row) {
    byId('detail-title').textContent = row.name;
    byId('detail-content').innerHTML = `<p class="detail-note">${row.resolution}</p><dl class="detail-facts">
      <div><dt>Service</dt><dd>${row.context}</dd></div><div><dt>Priority</dt><dd>${badge(row.priority)}</dd></div>
      <div><dt>Resolved</dt><dd>${ageLabel(row.age)}</dd></div><div><dt>Duration</dt><dd>${row.duration} min</dd></div></dl>`;
    detail.showModal();
  }
  byId('incident-rows').addEventListener('click', event => {
    const button = event.target.closest('[data-row]');
    if (button) showIncident(visibleIncidents()[Number(button.dataset.row)]);
  });
  byId('open-activity').addEventListener('click', () => {
    const incidents = cloudOpsDemo.incidents(environment, 168).slice(0, 3);
    activityRead.add(environment);
    byId('open-activity').classList.remove('unread');
    byId('detail-title').textContent = 'Recent activity';
    byId('detail-content').innerHTML = '<ul class="activity-list">' + incidents.map(row =>
      `<li><strong>${row.name}</strong><time>${ageLabel(row.age)}</time><small>Incident resolved in ${row.duration} min</small></li>`
    ).join('') + '</ul>';
    detail.showModal();
  });
  document.querySelectorAll('.close-dialog').forEach(button => button.addEventListener('click', () => button.closest('dialog').close()));
  [detail, search, sidebar].forEach(dialog => dialog.addEventListener('click', event => {
    if (event.target !== dialog || !dialog.matches(':modal')) return;
    const rect = dialog.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
  }));

  const field = byId('search-field');
  const results = byId('search-results');
  function searchDashboard() {
    const query = field.value.trim().toLowerCase();
    const sectionResults = sections.filter(([, name]) => name.toLowerCase().includes(query)).map(([id, name]) =>
      `<button class="pr-control" data-section="${id}">${name}<small>Section</small></button>`);
    const serviceResults = visibleIncidents().flatMap((row, index) => (row.name + ' ' + row.context).toLowerCase().includes(query) ?
      [`<button class="pr-control" data-row="${index}">${row.name}<small>Incident · ${ageLabel(row.age)}</small></button>`] : []);
    results.innerHTML = sectionResults.concat(serviceResults).join('') || '<p class="detail-note">No matching sections or services.</p>';
  }
  function openSearch() {
    field.value = '';
    searchDashboard();
    search.showModal();
    field.focus();
  }
  byId('open-search').addEventListener('click', openSearch);
  if (/Mac|iPhone|iPad/.test(navigator.platform)) byId('shortcut').textContent = '⌘ K';
  document.addEventListener('keydown', event => {
    if (!(event.ctrlKey || event.metaKey) || event.key.toLowerCase() !== 'k') return;
    event.preventDefault();
    if (!document.querySelector('dialog:modal')) openSearch();
  });
  field.addEventListener('input', searchDashboard);
  field.addEventListener('keydown', event => {
    const first = results.querySelector('button');
    if (event.key === 'Enter') { event.preventDefault(); first?.click(); }
    else if (event.key === 'ArrowDown') { event.preventDefault(); first?.focus(); }
  });
  results.addEventListener('click', event => {
    const button = event.target.closest('button');
    if (!button) return;
    search.close();
    if (button.dataset.section) navigate(button.dataset.section);
    else showIncident(visibleIncidents()[Number(button.dataset.row)]);
  });
  refresh();
})();
