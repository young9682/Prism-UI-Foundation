function createPerformanceChart(plot, svg, tip, reading) {
  const series = [
    { key: 'requests', label: 'Requests/min', suffix: '' },
    { key: 'latency', label: 'Avg response', suffix: ' ms' },
    { key: 'errors', label: 'Error rate', suffix: '%' }
  ];
  const clock = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'UTC' });
  const date = new Intl.DateTimeFormat('en-GB', { month: 'short', day: 'numeric', timeZone: 'UTC' });
  const chartTime = document.getElementById('chart-time');
  const values = document.querySelectorAll('.legend b');
  const instrument = () => document.documentElement.dataset.preset === 'spectrum';
  let samples = [];
  let hours = 24;
  let requestsMax = 500;
  let selected = null;
  let pinned = false;
  let box;
  const xFor = index => box.left + index * box.width / (samples.length - 1);
  const yFor = (sample, key) => {
    const { bottom, height, max } = box.scales[key];
    return bottom - height * sample[key] / max;
  };
  const positionFor = clientX => Math.max(0, Math.min(samples.length - 1,
    Math.round((clientX - plot.getBoundingClientRect().left - box.left) / box.width * (samples.length - 1))));
  function label(sample, forTick = false) {
    if (!forTick) return date.format(sample.time) + ' · ' + clock.format(sample.time) + ' UTC';
    if (hours > 24) return date.format(sample.time);
    return sample === samples.at(-1) ? '24:00' : clock.format(sample.time);
  }
  function curve(key) {
    const ys = samples.map(sample => yFor(sample, key));
    if (['signal', 'cobalt', 'slate'].includes(document.documentElement.dataset.preset)) {
      return ys.map((y, i) => `${i ? 'L' : 'M'}${xFor(i)} ${y}`).join(' ');
    }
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
      const last = instrument() && samples.at(-1);
      chartTime.textContent = last ? label(last) : '';
      values.forEach((value, i) => { value.textContent = last ? last[series[i].key] + series[i].suffix : ''; });
      reading.textContent = '';
      return;
    }
    const sample = samples[index];
    const x = xFor(index);
    cursor.innerHTML = `<line class="crosshair" x1="${x}" y1="${box.top}" x2="${x}" y2="${box.bottom}"/>` +
      series.map(({ key }) => `<circle class="point ${key}" cx="${x}" cy="${yFor(sample, key)}" r="4"/>`).join('');
    tip.hidden = box.inline;
    if (box.inline) {
      chartTime.textContent = label(sample);
      series.forEach(({ key, suffix }, i) => { values[i].textContent = sample[key] + suffix; });
    } else {
      tip.innerHTML = `<strong>${label(sample)}</strong>` + series.map(({ key, label: name, suffix }) =>
        `<div class="tip-row"><i class="pr-dot ${key}"></i>${name}<b>${sample[key]}${suffix}</b></div>`).join('');
      const left = x + tip.offsetWidth + 14 <= box.outerWidth ? x + 12 : x - tip.offsetWidth - 12;
      tip.style.left = Math.max(0, left) + 'px';
      tip.style.top = Math.max(2, Math.min(box.bottom - tip.offsetHeight, box.top + box.height * .29)) + 'px';
    }
    if (announce) reading.textContent = label(sample) + '. ' + series.map(item => item.label + ' ' + sample[item.key] + item.suffix).join(', ');
  }
  function draw() {
    if (!samples.length) return;
    const width = plot.clientWidth;
    const height = plot.clientHeight;
    if (!width || !height) return;
    box = { outerWidth: width, inline: width < 400 || instrument(), left: 30, top: 9, width: width - 55, height: height - 36, bottom: height - 27 };
    const style = document.documentElement.dataset.preset;
    const tracks = instrument() || style === 'slate';
    const bars = style === 'signal';
    const sparse = style === 'clay' || style === 'fern';
    if (tracks) { box.left = 53; box.width = width - 78; }
    if (bars) { box.left += 6; box.width -= 12; }
    box.scales = {};
    const band = tracks ? (box.height - 24) / 3 : box.height;
    series.forEach(({key}, i) => {
      const bottom = tracks ? box.top + i * (band + 12) + band : box.bottom;
      const max = key === 'requests' ? requestsMax : tracks && key === 'errors'
        ? Math.max(10, Math.ceil(Math.max(...samples.map(s => s.errors)) / 5) * 5) : 50;
      box.scales[key] = { height: band, bottom, max };
    });
    plot.closest('.chart-panel').classList.toggle('inline-readings', box.inline);
    svg.setAttribute('viewBox', `0 0 ${width} ${height}`);
    let grid = '';
    if (tracks) for (const {key} of series) {
      const {bottom,max} = box.scales[key];
      const unit = {requests:'/m',latency:'ms',errors:'%'}[key];
      grid += `<g class="${key}"><rect x="${box.left}" width="${box.width}" y="${bottom-band}" height="${band}" fill="currentColor" opacity=".055"/>
        <text class="axis" x="46" y="${bottom-band+10}" text-anchor="end">${max}${unit}</text>
        <text class="axis" x="46" y="${bottom}" text-anchor="end">0</text>
        <line x1="${box.left}" x2="${box.left+box.width}" y1="${bottom}" y2="${bottom}" stroke="currentColor" opacity=".45"/></g>`;
    }
    else for (let step = 0; step <= 5; step++) {
      const y = box.bottom - step * box.height / 5;
      grid += `<line class="guide" x1="${box.left}" x2="${box.left + box.width}" y1="${y}" y2="${y}"/>
        <text class="axis" x="${box.left - 7}" y="${y + 4}" text-anchor="end">${step * requestsMax / 5}</text>
        <text class="axis" x="${box.left + box.width + 7}" y="${y + 4}">${step * 10}</text>`;
    }
    const ticks = hours > 24 ? (width < 460 ? [0, 16, 32, 56] : [0, 8, 16, 24, 32, 40, 48, 56]) :
      Array.from({ length: width < 460 ? 5 : 9 }, (_, i) => Math.round(i * (samples.length - 1) / (width < 460 ? 4 : 8)));
    for (const index of ticks) {
      const x = xFor(index);
      grid += `<line class="guide" x1="${x}" x2="${x}" y1="${sparse ? box.bottom-4 : box.top}" y2="${box.bottom}"/>
        <text class="axis" x="${x}" y="${height - 6}" text-anchor="middle">${label(samples[index], true)}</text>`;
    }
    const curves = series.map(({ key }) => ({ key, line: curve(key) }));
    const gradients = curves.map(({ key }) => `<linearGradient class="${key}" id="fill-${key}" x1="0" y1="0" x2="0" y2="1" gradientUnits="objectBoundingBox"><stop stop-color="currentColor" stop-opacity=".14"/><stop offset="1" stop-color="currentColor" stop-opacity=".005"/></linearGradient>`).join('');
    const fills = bars || sparse ? '' : curves.map(({ key, line }) => `<path d="${line} L${xFor(samples.length - 1)} ${box.scales[key].bottom} H${box.left} Z" fill="url(#fill-${key})"/>`).join('');
    const lines = curves.map(({ key, line }) => {
      if (bars && key === 'requests') {
        const w = Math.min(12, (xFor(1) - xFor(0)) * .68);
        return samples.map((s,i) => `<rect class="requests" fill="currentColor" opacity=".62" x="${xFor(i)-w/2}" width="${w}" y="${yFor(s,key)}" height="${box.bottom-yFor(s,key)}"/>`).join('');
      }
      const dots = sparse || style === 'ivory' || style === 'gilt' ? ticks : style === 'cobalt' ? [samples.length-1] : [];
      const markers = dots.map(i => {
        const x = xFor(i), y = yFor(samples[i],key);
        return style === 'gilt' ? `<path d="M${x} ${y-4}l4 4-4 4-4-4z" fill="currentColor" class="${key}"/>`
          : `<circle class="point ${key}" cx="${x}" cy="${y}" r="${sparse ? 3 : 2.6}"/>`;
      }).join('');
      return `<path class="line ${key}" d="${line}"/>` + markers;
    }).join('');
    svg.innerHTML = `<defs>${gradients}</defs>${grid}${fills}${lines}<g class="cursor"></g>`;
    select(selected);
  }
  plot.addEventListener('pointermove', event => {
    if (!pinned && box && event.pointerType !== 'touch') select(positionFor(event.clientX));
  });
  function pin(next) {
    pinned = next;
    plot.toggleAttribute('data-pinned', pinned);
  }
  plot.addEventListener('click', event => {
    if (!box) return;
    const index = positionFor(event.clientX);
    pin(!pinned || index !== selected);
    select(pinned ? index : null, true);
  });
  plot.addEventListener('pointerleave', event => { if (!pinned && event.pointerType !== 'touch' && !plot.matches(':focus-visible')) select(null); });
  plot.addEventListener('focus', () => select(selected ?? Math.floor(samples.length / 2), true));
  plot.addEventListener('blur', () => { if (!pinned) select(null); });
  plot.addEventListener('keydown', event => {
    const middle = selected ?? Math.floor(samples.length / 2);
    const indices = { ArrowLeft: Math.max(0, middle - 1), ArrowRight: Math.min(samples.length - 1, middle + 1), Home: 0, End: samples.length - 1, Escape: null };
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      pin(!pinned);
      select(pinned ? middle : null, true);
      return;
    }
    if (!Object.hasOwn(indices, event.key)) return;
    if (event.key === 'Escape') pin(false);
    event.preventDefault();
    select(indices[event.key], true);
  });
  new ResizeObserver(draw).observe(plot);
  document.documentElement.addEventListener('prism:appearance', draw);
  return (environment, period) => {
    hours = period;
    requestsMax = cloudOpsDemo.environments[environment].requestsMax;
    samples = cloudOpsDemo.samples(environment, hours);
    pin(false);
    selected = null;
    draw();
  };
}
