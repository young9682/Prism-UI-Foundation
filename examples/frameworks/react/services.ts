import type { Tone } from '@prism-ui/foundation/theme';

type Incident = { name: string; context: string; resolution: string; age: number; duration: number; priority: number };
declare const cloudOpsDemo: { incidents(environment: 'production', hours: number): Incident[] };
type Health = 'Healthy' | 'Watching' | 'Maintenance';
export const tones: Record<Health, Tone> = { Healthy: 'good', Watching: 'warn', Maintenance: 'quiet' };
const inventory: Record<string, { owner: string; health: Health; capacity: number }> = {
  'API Gateway': { owner: 'Edge Platform', health: 'Healthy', capacity: 42 },
  'Authentication Service': { owner: 'Identity', health: 'Healthy', capacity: 38 },
  'Notification Delivery': { owner: 'Messaging', health: 'Watching', capacity: 78 },
  'Media Upload Service': { owner: 'Storage', health: 'Healthy', capacity: 54 },
  'Event Stream': { owner: 'Messaging', health: 'Healthy', capacity: 63 },
  'Worker Scheduler': { owner: 'Compute', health: 'Watching', capacity: 82 },
  'Search Index': { owner: 'Storage', health: 'Maintenance', capacity: 31 },
  'Edge Cache': { owner: 'Edge Platform', health: 'Healthy', capacity: 46 }
};
const incidents = cloudOpsDemo.incidents('production', 168);
export const services = Object.entries(inventory).map(([name, meta]) => {
  const history = incidents.filter(item => item.name === name);
  return { ...meta, name, id: name.toLowerCase().replaceAll(' ', '-'), description: history[0].context, history };
});
export type Service = (typeof services)[number];
