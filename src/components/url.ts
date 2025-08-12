const BASE = (
  import.meta.env.VITE_ASSET_BASE_URL ||
  import.meta.env.VITE_API_BASE_URL ||
  ""
).replace(/\/+$/, "");

export function toAbsoluteUrl(path?: string | null): string | undefined {
  if (!path) return undefined;
  if (/^https?:\/\//i.test(path)) return path; // already absolute
  if (!BASE) return undefined; // no base provided
  const p = path.startsWith("/") ? path : `/${path}`;
  return `${BASE}${p}`;
}
