/**
 * Small formatting helpers shared by the four public websites.
 *
 * The public pages are read-only marketing surfaces, so they only need to
 * render catalogue values: prices, durations and session times.
 */

const INR = 'INR';

/** Formats an API amount (string) as a currency string, e.g. 220 -> "₹220". */
export function formatPrice(amount: string | number | null | undefined, currency?: string | null): string {
  const value = Number(amount ?? 0);
  if (!Number.isFinite(value)) return '';
  try {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: currency || INR,
      maximumFractionDigits: value % 1 === 0 ? 0 : 2,
    }).format(value);
  } catch {
    return `₹${Math.round(value)}`;
  }
}

/** Formats a duration in minutes as "60 min" or "2 hr". */
export function formatDuration(minutes: number | null | undefined): string {
  const value = Number(minutes ?? 0);
  if (!Number.isFinite(value) || value <= 0) return '—';
  if (value < 60) return `${value} min`;
  const hours = Math.floor(value / 60);
  const rest = value % 60;
  return rest === 0 ? `${hours} hr` : `${hours} hr ${rest} min`;
}

/** Formats an ISO timestamp as a readable day + time, e.g. "24 Dec · 07:00". */
export function formatSessionDate(value: string | null | undefined): string {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return new Intl.DateTimeFormat('en-IN', {
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(date);
}

/** Formats an ISO timestamp as "Thu, 24 Dec". */
export function formatDay(value: string | null | undefined): string {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return new Intl.DateTimeFormat('en-IN', {
    weekday: 'short',
    day: '2-digit',
    month: 'short',
  }).format(date);
}

/** Turns "organic_farming" into "Organic farming" for display. */
export function humanise(value: string | null | undefined): string {
  if (!value) return '';
  const spaced = value.replace(/[_-]+/g, ' ').trim();
  return spaced.charAt(0).toUpperCase() + spaced.slice(1);
}
