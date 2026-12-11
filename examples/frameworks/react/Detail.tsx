import { useState } from 'react';
import { Badge, Button, Card, Meter } from '@prism-ui/react';
import { readSession, writeSession } from '../shell';
import { services, tones } from './services';

export function Detail({ id }: { id: string }) {
  const [watched, setWatched] = useState(() => readSession<string[]>('watched.v1', [], (v): v is string[] => Array.isArray(v) && v.every(id => typeof id === 'string')));
  const service = services.find(s => s.id === id);
  if (!service) return <><h1>Service not found</h1><a href="#data">Back to service registry</a></>;
  const following = watched.includes(service.id);
  function toggleWatch() {
    const next = following ? watched.filter(item => item !== id) : [...watched, id];
    setWatched(next); writeSession('watched.v1', next);
  }
  return <>
    <a className="back-link" href="#data">← Service registry</a>
    <header className="page-head split"><div><h1>{service.name}</h1><p>{service.description}</p></div>
      <Button primary={!following} aria-pressed={following} onClick={toggleWatch}>{following ? 'Watching service' : 'Watch service'}</Button></header>
    <div className="work-columns"><Card className="work-card"><h2>Service profile</h2><dl className="facts">
      <div><dt>Owner</dt><dd>{service.owner}</dd></div><div><dt>Environment</dt><dd>Production</dd></div>
      <div><dt>Health</dt><dd><Badge tone={tones[service.health]}>{service.health}</Badge></dd></div></dl></Card>
    <Card className="work-card capacity"><h2>Capacity in use</h2><strong>{service.capacity}%</strong><Meter value={service.capacity} label="Capacity in use" /></Card></div>
    <Card className="work-card"><h2>Resolved incidents</h2><ol className="activity-list">{service.history.map(item =>
      <li key={item.age}><time>{item.age} h ago</time><div><strong>{item.resolution}</strong><small>Priority {item.priority} · Resolved in {item.duration} min</small></div></li>)}</ol></Card>
  </>;
}
