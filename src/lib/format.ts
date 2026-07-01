/** Format integer minor units (cents) as currency. */
export function formatMoney(minor: number, currency = 'USD'): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
  }).format((minor ?? 0) / 100);
}

/**
 * Convert a user-entered major-unit amount (e.g. "12.50") to integer minor units.
 * Returns null if invalid. Rounds to the nearest cent to avoid float artifacts.
 */
export function toMinor(input: string): number | null {
  const trimmed = input.trim();
  if (!trimmed) return null;
  const n = Number(trimmed);
  if (!Number.isFinite(n) || n <= 0) return null;
  return Math.round(n * 100);
}

export function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}
