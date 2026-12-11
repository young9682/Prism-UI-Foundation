function createPerformanceChart(plot, svg, tip, reading) {
  const series = [
    { key: 'requests', label: 'Requests/min', suffix: '' },
    { key: 'latency', label: 'Avg response', suffix: ' ms' },
    { key: 'errors', label: 'Error rate', suffix: '%' }
  ];
  const clock = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'UTC' });
  const date = new Intl.DateTimeFormat('en-GB', { month: 'short', day: 'numeric', timeZone: 'UTC' });
  let samples = [];
  let hours = 24;
  let requestsMax = 500;
  let selected = null;
  let box;
  const xFor = index => box.left + index * box.width / (samples.length - 1);
  const yFor = (sample, key) => box.top + box.height * (1 - sample[key] / (key === 'requests' ? requestsMax : 50));
  const positionFor = clientX => Math.max(0, Math.min(samples.length - 1,
    Math.round((clientX - plot.getBoundingClientRect().left - box.left) / box.width * (samples.length - 1))));
  function label(sample, forTick = false) {
    if (hours > 24) return forTick ? date.format(sample.time) : date.format(sample.time) + ' · ' + clock.format(sample.time) + ' UTC';
    if (forTick && sample === samples.at(-1)) return '24:00';
    return clock.format(sample.time) + (forTick ? '' : ' UTC');
  }
  function curve(key) {
    const ys = samples.map(sample => yFor(sample, key));
    const third = (xFor(1) - xFor(0)) / 3;
    // Monotone tangents keep a smooth trace inside the measured range.
    const slopes = ys.map((y, i) => {
      if (i === 0) return ys[1] - y;
      if (i === ys.length - 1) return y - ys[i - 1];
      const a = y - ys[i - 1], b = ys[i + 1] - y;
      return a * b > 0 ? 2 * a * b / (a + b) : 0;
    });
    let line = `M${xFor(0)} ${ys[0]}`;
    for (let i = 1; i < ys.length; i++) {
      line += ` C${xFor(i - 1) + third} ${ys[i - 1] + slopes[i - 1] / 3},${xFor(i) - third} ${ys[i] - slopes[i] / 3},${xFor(i)} ${ys[i]}`;
    }
    return line;
  }
  function select(index, announce = false) {
    selected = index;
    const cursor = svg.querySelector('.cursor');
    if (!cursor) return;
    if (index === null) {
      cursor.replaceChildren();
      tip.hidden = true;
      return;
    }
    const sample = samples[index];
    const x = xFor(index);
    cursor.innerHTML = `<line class="crosshair" x1="${x}" y1="${box.top}" x2="${x}" y2="${box.bottom}"/>` +
      series.map(({ key }) => `<circle class="point ${key}" cx="${x}" cy="${yFor(sample, key)}" r="4"/>`).join('');
    tip.innerHTML = `<strong>${label(sample)}</strong>` + series.map(({ key, label: name, suffix }) =>
      `<div class="tip-row"><i class="pr-dot ${key}"></i>${name}<b>${sample[key]}${suffix}</b></div>`).join('');
    tip.hidden = false;
    const tipWidth = tip.offsetWidth;
    const left = x + tipWidth + 14 <= box.outerWidth ? x + 12 : x - tipWidth - 12;
    tip.style.left = Math.max(0, Math.min(box.outerWidth - tipWidth, left)) + 'px';
    tip.style.top = Math.max(2, Math.min(box.bottom - tip.offsetHeight, box.top + box.height * .29)) + 'px';
    if (announce) reading.textContent = label(sample) + '. ' + series.map(item => item.label + ' ' + sample[item.key] + item.suffix).join(', ');
  }
  function draw() {
    if (!samples.length) return;
    const width = plot.clientWidth;
    const height = plot.clientHeight;
    if (!width || !height) return;
    box = { outerWidth: width, left: 30, top: 9, width: width - 55, height: height - 36, bottom: height - 27 };
    svg.setAttribute('viewBox', `0 0 ${width} ${height}`);
    let grid = '';
    for (let step = 0; step <= 5; step++) {
      const y = box.bottom - step * box.height / 5;
      grid += `<line class="guide" x1="${box.left}" x2="${box.left + box.width}" y1="${y}" y2="${y}"/>
        <text class="axis" x="${box.left - 7}" y="${y + 4}" text-anchor="end">${step * requestsMax / 5}</text>
        <text class="axis" x="${box.left + box.width + 7}" y="${y + 4}">${step * 10}</text>`;
    }
    const ticks = hours > 24 ? (width < 460 ? [0, 16, 32, 56] : [0, 8, 16, 24, 32, 40, 48, 56]) :
      Array.from({ length: width < 460 ? 5 : 9 }, (_, i) => Math.round(i * (samples.length - 1) / (width < 460 ? 4 : 8)));
    for (const index of ticks) {
      const x = xFor(index);
      grid += `<line class="guide" x1="${x}" x2="${x}" y1="${box.top}" y2="${box.bottom}"/>
        <text class="axis" x="${x}" y="${height - 6}" text-anchor="middle">${label(samples[index], true)}</text>`;
    }
    const curves = series.map(({ key }) => ({ key, line: curve(key) }));
    const gradients = curves.map(({ key }) => `<linearGradient class="${key}" id="fill-${key}" x1="0" y1="0" x2="0" y2="1" gradientUnits="objectBoundingBox"><stop stop-color="currentColor" stop-opacity=".14"/><stop offset="1" stop-color="currentColor" stop-opacity=".005"/></linearGradient>`).join('');
    const fills = curves.map(({ key, line }) => `<path d="${line} L${xFor(samples.length - 1)} ${box.bottom} H${box.left} Z" fill="url(#fill-${key})"/>`).join('');
    const lines = curves.map(({ key, line }) => `<path class="line ${key}" d="${line}"/>`).join('');
    svg.innerHTML = `<defs>${gradients}</defs>${grid}${fills}${lines}<g class="cursor"></g>`;
    select(selected);
  }
  plot.addEventListener('pointermove', event => {
    if (box && event.pointerType !== 'touch') select(positionFor(event.clientX));
  });
  plot.addEventListener('pointerdown', event => { if (box) select(positionFor(event.clientX)); });
  plot.addEventListener('pointerleave', event => { if (event.pointerType !== 'touch' && !plot.matches(':focus-visible')) select(null); });
  plot.addEventListener('focus', () => select(selected ?? Math.floor(samples.length / 2), true));
  plot.addEventListener('blur', () => select(null));
  plot.addEventListener('keydown', event => {
    const middle = selected ?? Math.floor(samples.length / 2);
    const indices = { ArrowLeft: Math.max(0, middle - 1), ArrowRight: Math.min(samples.length - 1, middle + 1), Home: 0, End: samples.length - 1, Escape: null };
    if (!Object.hasOwn(indices, event.key)) return;
    event.preventDefault();
    select(indices[event.key], true);
  });
  new ResizeObserver(draw).observe(plot);
  return (environment, period) => {
    hours = period;
    requestsMax = cloudOpsDemo.environments[environment].requestsMax;
    samples = cloudOpsDemo.samples(environment, hours);
    selected = plot.clientWidth >= 490 ? Math.round((samples.length - 1) * .375) : null;
    draw();
  };
}
