import { type ClassValue, clsx } from "clsx";

export function cn(...inputs: ClassValue[]) {
  return clsx(inputs);
}

export function formatDate(value?: string | null, opts: Intl.DateTimeFormatOptions = { year: "numeric", month: "short" }): string {
  if (!value) return "";
  try {
    return new Intl.DateTimeFormat("en-US", opts).format(new Date(value));
  } catch {
    return value;
  }
}

export function formatDateRange(start?: string | null, end?: string | null, isCurrent?: boolean): string {
  const startLabel = start ? formatDate(start) : "";
  if (isCurrent) return `${startLabel} — Present`;
  if (!end) return startLabel;
  return `${startLabel} — ${formatDate(end)}`;
}

export function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}
