export function parseQuizDate(value?: string | null) {
  if (!value) return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

const monthAndDay = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric" });

export function formatQuizDate(value?: string | Date | null) {
  const date = value instanceof Date ? value : parseQuizDate(value);
  if (!date || Number.isNaN(date.getTime())) return null;

  const hours = date.getHours();
  const minutes = date.getMinutes();
  const minuteSuffix = minutes ? `:${String(minutes).padStart(2, "0")}` : "";
  return `${monthAndDay.format(date)} at ${hours % 12 || 12}${minuteSuffix}${hours < 12 ? "am" : "pm"}`;
}

export function toLocalDateTime(value?: string | null) {
  const date = parseQuizDate(value);
  if (!date) return "";

  const pad = (part: number) => String(part).padStart(2, "0");
  const day = `${String(date.getFullYear()).padStart(4, "0")}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
  return `${day}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export function fromLocalDateTime(value: string) {
  if (!value) return null;

  const iso = parseQuizDate(value)?.toISOString();
  // Date can silently move a nonexistent local time forward across a DST gap.
  if (!iso || !value.startsWith(toLocalDateTime(iso))) {
    throw new Error("Enter a valid date and time.");
  }
  return iso;
}
