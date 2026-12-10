import { format, formatDistanceToNowStrict } from "date-fns";

export function relativeTime(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "Unknown date";
  return `${formatDistanceToNowStrict(d)} ago`;
}

export function shortDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "Unknown date";
  return format(d, "d MMM yyyy");
}

/** Accepts "freelance", "r/freelance" or "/r/freelance"; returns "r/freelance" or null. */
export function normalizeSubreddit(raw: string): string | null {
  const cleaned = raw.trim().replace(/^\/?r\//i, "").replace(/\/$/, "");
  if (!/^[A-Za-z0-9][A-Za-z0-9_]{1,20}$/.test(cleaned)) return null;
  return `r/${cleaned}`;
}

export function initials(name: string | undefined): string {
  if (!name) return "DW";
  const parts = name.trim().split(/\s+/).filter(Boolean);
  const a = parts[0]?.[0] ?? "";
  const b = parts[1]?.[0] ?? parts[0]?.[1] ?? "";
  return (a + b).toUpperCase() || "DW";
}

export function newId(prefix: string): string {
  const rand =
    typeof crypto !== "undefined" && "randomUUID" in crypto
      ? crypto.randomUUID().slice(0, 8)
      : Math.random().toString(36).slice(2, 10);
  return `${prefix}_${rand}`;
}

export function csvEscape(value: string | number | undefined): string {
  const s = value === undefined ? "" : String(value);
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}
