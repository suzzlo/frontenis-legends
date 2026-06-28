export function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString('es-ES', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function formatShortDate(iso: string): string {
  return new Date(iso).toLocaleDateString('es-ES', {
    day: 'numeric',
    month: 'short',
  });
}

export function todayISO(): string {
  return new Date().toISOString().slice(0, 10);
}

export function pct(rate: number): string {
  return `${Math.round(rate * 100)}%`;
}
