import React, { useState } from 'react';
import { createRoot } from 'react-dom/client';
import { Button, Card, Meter, ThemeScope } from '@prism-ui/react';
import type { Mode } from '@prism-ui/foundation/theme';
import '@prism-ui/foundation/tokens.css';
import '@prism-ui/foundation/components.css';
import './page.css';

function App() {
  const [mode, setMode] = useState<Mode>('dark');
  return <ThemeScope palette="graphite" mode={mode}><main><Card><h1>Service capacity</h1><p>API Gateway · 42% in use</p>
    <Meter value={42} label="Capacity in use" /><p><Button onClick={() => setMode(mode === 'dark' ? 'light' : 'dark')}>Switch color mode</Button></p>
  </Card></main></ThemeScope>;
}
createRoot(document.getElementById('app')!).render(<App />);
