import { useState } from 'react';
import { Badge, Button, Card, DataTable, TextField } from '@prism-ui/react';
import { services, tones } from './services';

export function DataManagement() {
  const [query, setQuery] = useState('');
  const [health, setHealth] = useState('All');
  const [page, setPage] = useState(1);
  const needle = query.trim().toLowerCase();
  const matches = services.filter(s => (health === 'All' || s.health === health) && (s.name + ' ' + s.owner).toLowerCase().includes(needle));
  const pageSize = 4;
  const pages = Math.max(1, Math.ceil(matches.length / pageSize));
  function filter(value: string) { setHealth(value); setPage(1); }
  return <>
    <header className="page-head"><h1>Service registry</h1><p>Production services, ownership and operating status.</p></header>
    <div className="summary-strip" aria-label="Filter by health">
      {Object.entries(tones).map(([label, tone]) => <button key={label} className={'metric pr-tone-' + tone} aria-pressed={health === label}
        onClick={() => filter(health === label ? 'All' : label)}><span><i className="pr-dot" />{label}</span><strong>{services.filter(s => s.health === label).length}</strong></button>)}
    </div>
    <Card className="work-card"><div className="card-head"><h2>Services</h2><div className="filter-tools">
      <div><label className="pr-sr-only" htmlFor="service-query">Find a service</label><TextField id="service-query" type="search" placeholder="Service or team" value={query} onChange={e => { setQuery(e.target.value); setPage(1); }} /></div>
      <div><label className="pr-sr-only" htmlFor="service-health">Health</label><select id="service-health" className="pr-field" value={health} onChange={e => filter(e.target.value)}><option value="All">All statuses</option>{Object.keys(tones).map(s => <option key={s}>{s}</option>)}</select></div>
    </div></div>
    <div className="table-wrap" tabIndex={0} role="region" aria-label="Service table"><DataTable className="service-table"><caption className="pr-sr-only">Production service inventory</caption>
      <thead><tr><th scope="col">Service</th><th scope="col">Owner</th><th scope="col">Status</th></tr></thead>
      <tbody>{matches.slice((page - 1) * pageSize, page * pageSize).map((s,i) =>
        <tr key={s.id} data-index={String((page-1)*pageSize+i+1).padStart(2,'0')} data-health={s.health}>
          <td><a href={'#detail/' + s.id}>{s.name}</a><small>{s.description}</small></td>
          <td className="service-owner"><span aria-hidden="true">Owner · </span>{s.owner}</td>
          <td className="service-status"><Badge tone={tones[s.health]}>{s.health}</Badge></td>
        </tr>
      )}</tbody>
    </DataTable></div>
    {!matches.length && <p className="empty-results">No matching services. <Button onClick={() => { setQuery(''); filter('All'); }}>Clear filters</Button></p>}
    <footer className="table-foot"><span role="status">{matches.length ? (page - 1) * pageSize + 1 : 0}–{Math.min(page * pageSize, matches.length)} of {matches.length} services</span>
      <div><Button disabled={page <= 1} onClick={() => setPage(page - 1)}>Previous</Button><Button disabled={page >= pages} onClick={() => setPage(page + 1)}>Next</Button></div>
    </footer></Card>
  </>;
}
