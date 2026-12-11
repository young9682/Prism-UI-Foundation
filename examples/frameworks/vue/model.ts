import { shallowRef, watch } from 'vue';
import { readSession, writeSession } from '../shell';

type Profile = { name: string; email: string };
type Member = Profile & { role: 'Owner' | 'Editor' | 'Viewer' };
type Preferences = { name: string; zone: string; digest: boolean };
export const timezones = ['UTC', 'Asia/Shanghai', 'Europe/London', 'America/New_York'];
function profile(value: unknown): value is Profile {
  return !!value && typeof value === 'object' && 'name' in value && typeof value.name === 'string' && !!value.name.trim() &&
    'email' in value && typeof value.email === 'string' && !!value.email.trim();
}
function state<T>(key: string, fallback: T, valid: (v: unknown) => v is T) {
  const value = shallowRef<T>(readSession(key, fallback, valid));
  watch(value, next => writeSession(key, next), { flush: 'sync' });
  return value;
}
export const preferences = state<Preferences>('preferences.v1', { name: 'Platform Operations', zone: 'UTC', digest: true },
  (v): v is Preferences => !!v && typeof v === 'object' && 'name' in v && typeof v.name === 'string' && !!v.name.trim() &&
    'zone' in v && typeof v.zone === 'string' && timezones.includes(v.zone) && 'digest' in v && typeof v.digest === 'boolean');
export const members = state<Member[]>('members.v1', [
  { name: 'Alex Chen', email: 'alex@example.test', role: 'Owner' }, { name: 'Mina Park', email: 'mina@example.test', role: 'Editor' },
  { name: 'Sam Rivera', email: 'sam@example.test', role: 'Viewer' }
], (v): v is Member[] => Array.isArray(v) && v.every(m => profile(m) && 'role' in m && ['Owner', 'Editor', 'Viewer'].includes(String(m.role))) && v.filter(m => m.role === 'Owner').length === 1);
export const profiles = state<Profile[]>('profiles.v1', [{ name: 'Alex Chen', email: 'alex@example.test' }],
  (v): v is Profile[] => Array.isArray(v) && v.length > 0 && v.every(profile));
export const signedIn = state<string>('session.v1', '', (v): v is string => typeof v === 'string');
