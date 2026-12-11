/* Local fixtures, with a fixed UTC clock so the demo is reproducible offline. */
const cloudOpsDemo = (() => {
  const endTime = Date.UTC(2026, 11, 11);
  const hour = 3_600_000;
  const services = [
    ['API Gateway', 'External traffic routing', 'A route update restored normal traffic flow.'],
    ['Authentication Service', 'OAuth provider', 'The token cache was refreshed and sign-ins recovered.'],
    ['Notification Delivery', 'SMS dispatcher', 'Queued messages drained after a worker restart.'],
    ['Media Upload Service', 'Object storage handler', 'Uploads resumed after the storage connection recovered.'],
    ['Event Stream', 'Message broker', 'Consumer lag returned to its usual range.'],
    ['Worker Scheduler', 'Job allocation', 'The scheduler rebalanced the worker queue.'],
    ['Search Index', 'Document indexing', 'The pending indexing batch finished processing.'],
    ['Edge Cache', 'Content delivery', 'The affected cache node rejoined the pool.']
  ];
  // Service index, age in hours, resolution in minutes, incident priority.
  const productionEvents = [
    [0, 2, 4, 1], [1, 4, 3, 2], [2, 5.5, 4, 3], [3, 8, 10, 1],
    [4, 11, 6, 2], [5, 14, 2, 3], [6, 18, 5, 3], [7, 22, 8, 2],
    [1, 36, 4, 3], [5, 72, 6, 2], [4, 96, 3, 3], [0, 143, 7, 2]
  ];
  const stagingEvents = [[5, 3, 2, 3], [2, 7, 3, 3], [6, 15, 4, 2], [7, 40, 3, 3], [3, 118, 5, 2]];
  const environments = {
    production: {
      health: '98.2%', healthChange: '+1.2 pts', instances: 142, instanceChange: '+8',
      cost: 13200, forecast: 18400, allocated: 120, used: 86, requestsMax: 500,
      resources: [23, 91, 24, 72], events: productionEvents
    },
    staging: {
      health: '99.4%', healthChange: '+0.6 pts', instances: 38, instanceChange: '+2',
      cost: 2870, forecast: 4100, allocated: 32, used: 14, requestsMax: 250,
      resources: [14, 48, 17, 31], events: stagingEvents
    }
  };

  const traffic = [427, 451, 435, 448, 456, 453, 445, 458, 430, 423, 414, 419, 424, 405, 418, 425, 444, 450, 471, 403, 458, 462, 451, 415, 444];
  const response = [29, 30, 29, 33, 33, 33, 30, 35, 31, 33, 34, 33, 32, 34, 32, 33, 30, 32, 34, 29, 31, 34, 32, 33, 33];
  const errors = [7, 8.4, 8.1, 0.6, 7.3, 6.7, 1.7, 4.7, 6.2, 3.8, 8.3, 4.2, 7.4, 6.1, 8.2, 7.7, 7.4, 9.1, 0.5, 1.8, 5.1, 4.9, 7.1, 6.2, 4.9];
  const interpolate = (values, position) => {
    const left = Math.floor(position);
    return values[left] + (values[Math.min(left + 1, 24)] - values[left]) * (position - left);
  };
  function samples(environment, hours) {
    const count = hours === 6 ? 25 : hours === 24 ? 49 : 57;
    return Array.from({ length: count }, (_, index) => {
      const time = endTime - hours * hour * (1 - index / (count - 1));
      const offset = (time - endTime) / hour;
      const day = Math.floor(offset / 24);
      const part = offset === 0 ? 24 : offset - day * 24;
      const drift = offset === 0 ? 0 : Math.sin((day + 1) * 1.4);
      const ripple = Math.sin(part * Math.PI) * 5;
      const scale = environment === 'production' ? 1 : .4;
      const req = (interpolate(traffic, part) + ripple + drift * 20) * scale;
      const ms = (interpolate(response, part) + ripple / 8 + drift * 2) * (.7 + .3 * scale);
      const rate = (interpolate(errors, part) + drift * .45) * scale;
      return { time, requests: Math.round(req), latency: Math.round(ms), errors: Math.max(0, Math.round(rate * 10) / 10) };
    });
  }
  function incidents(environment, hours) {
    return environments[environment].events.filter(([, age]) => age <= hours).map(([service, age, duration, priority]) => {
      const [name, context, resolution] = services[service];
      return { name, context, resolution, age, duration, priority };
    });
  }
  return { environments, samples, incidents };
})();
