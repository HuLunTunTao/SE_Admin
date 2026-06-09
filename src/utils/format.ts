/** Format Unix seconds as readable date string */
export function formatUnixSeconds(seconds: number): string {
  const d = new Date(seconds * 1000);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  const h = String(d.getHours()).padStart(2, '0');
  const min = String(d.getMinutes()).padStart(2, '0');
  return `${y}-${m}-${day} ${h}:${min}`;
}

/** Format Unix seconds as date only */
export function formatUnixDate(seconds: number): string {
  const d = new Date(seconds * 1000);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

/** Format money in yuan with 2 decimal places */
export function formatMoney(cents: number): string {
  return `¥${(cents / 100).toFixed(2)}`;
}

/** Format money in yuan (may already be in yuan) */
export function formatPrice(value: number): string {
  // If value is large (> 100000), it might be in cents; otherwise treat as yuan
  // For display purposes, assume the backend sends values consistently
  return `¥${value.toFixed(2)}`;
}

/** Resolve media URL: absolute stays as-is, relative paths get /api prefix */
export function resolveMediaUrl(url: string): string {
  if (!url) return '';
  if (url.startsWith('http://') || url.startsWith('https://')) return url;
  if (url.startsWith('/')) return url;
  return `/${url}`;
}
