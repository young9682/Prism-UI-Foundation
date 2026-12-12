import type { ComponentPropsWithRef } from 'react';
import { percent, resolveAppearance, type Preset, type Mode, type Palette, type Tone } from '@prism-ui/foundation/theme';

export function ThemeScope({ preset, palette, mode, className, ...props }: ComponentPropsWithRef<'div'> & { preset?: Preset; palette?: Palette; mode?: Mode }) {
  const appearance = resolveAppearance({ preset, palette, mode });
  return <div {...props} data-preset={appearance.preset} data-palette={appearance.palette} data-theme={appearance.mode} className={['pr-app', className].filter(Boolean).join(' ')} />;
}

export function Button({ primary, type = 'button', className, ...props }: ComponentPropsWithRef<'button'> & { primary?: boolean }) {
  return <button {...props} type={type} className={['pr-control', primary && 'pr-primary', className].filter(Boolean).join(' ')} />;
}

export function Card({ className, ...props }: ComponentPropsWithRef<'section'>) {
  return <section {...props} className={['pr-panel', className].filter(Boolean).join(' ')} />;
}

export function TextField({ className, ...props }: ComponentPropsWithRef<'input'>) {
  return <input {...props} className={['pr-field', className].filter(Boolean).join(' ')} />;
}

export function Badge({ tone = 'quiet', className, children, ...props }: ComponentPropsWithRef<'span'> & { tone?: Tone }) {
  return <span {...props} className={['pr-badge', 'pr-tone-' + tone, className].filter(Boolean).join(' ')}><i className="pr-dot" aria-hidden="true" />{children}</span>;
}

export function DataTable({ className, ...props }: ComponentPropsWithRef<'table'>) {
  return <table {...props} className={['pr-table', className].filter(Boolean).join(' ')} />;
}

export function Meter({ value, label, className, ...props }: Omit<ComponentPropsWithRef<'div'>, 'children'> & { value: number; label: string }) {
  const level = percent(value);
  return <div {...props} className={['pr-meter', className].filter(Boolean).join(' ')} role="meter" aria-label={label} aria-valuemin={0} aria-valuemax={100} aria-valuenow={level}>
    <span style={{ width: level + '%' }} />
  </div>;
}
