import { useEffect, useSyncExternalStore } from 'react';
import { createRoot } from 'react-dom/client';
import { ThemeScope } from '@prism-ui/react';
import { mountShell, onAppearance, onRoute, theme } from '../shell';
import { DataManagement } from './DataManagement';
import { Detail } from './Detail';
import { services } from './services';

mountShell('data');
function App() {
  const appearance = useSyncExternalStore(onAppearance, () => theme.current);
  const hash = useSyncExternalStore(onRoute, () => location.hash);
  const [view, id] = hash.slice(1).split('/');
  const inList = !view || view === 'data';
  const title = inList ? 'Service registry' : view === 'detail' ? services.find(s => s.id === id)?.name || 'Service not found' : 'Page not found';
  useEffect(() => { document.title = title + ' · CloudOps'; }, [title]);
  return <ThemeScope {...appearance}>
    <div hidden={!inList}><DataManagement /></div>
    {view === 'detail' && <Detail id={id} />}
    {!inList && view !== 'detail' && <><h1>Page not found</h1><a href="#data">Back to service registry</a></>}
  </ThemeScope>;
}
createRoot(document.getElementById('app')!).render(<App />);
