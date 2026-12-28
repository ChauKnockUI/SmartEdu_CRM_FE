/** Round avatar with the given name's initial (Vietnamese names: the last word). Decorative: the name is always shown beside it. */
export function InitialAvatar({ name, size = 'md' }: { name?: string | null; size?: 'sm' | 'md' }) {
  const initial = name?.trim().split(/\s+/).pop()?.[0]?.toUpperCase() || '?';
  return <span className={`crm-avatar${size === 'sm' ? ' is-sm' : ''}`} aria-hidden="true">{initial}</span>;
}
