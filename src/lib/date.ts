const DAY_MS = 86_400_000;

export function toIsoDate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function addDays(date: Date, days: number): Date {
  const next = new Date(date);
  next.setDate(next.getDate() + days);
  return next;
}

export function daysBetween(start: string, end: string): number {
  const startDate = new Date(`${start}T12:00:00`);
  const endDate = new Date(`${end}T12:00:00`);
  return Math.max(0, Math.round((endDate.getTime() - startDate.getTime()) / DAY_MS));
}

export function defaultWindow(
  windowDays: number,
  now = new Date(),
): { start: string; end: string } {
  return {
    start: toIsoDate(addDays(now, 1)),
    end: toIsoDate(addDays(now, windowDays)),
  };
}

export function monthOf(dateText: string): number {
  return Number(dateText.slice(5, 7));
}

export function formatShortDate(dateText: string): string {
  return new Intl.DateTimeFormat("zh-CN", {
    month: "short",
    day: "numeric",
  }).format(new Date(`${dateText}T12:00:00`));
}

export function formatDateTime(value: string | null): string {
  if (!value) return "尚未刷新";
  return new Intl.DateTimeFormat("zh-CN", {
    month: "numeric",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(value));
}

export function weekdayLeaveDays(startDate: string, durationDays: number): number {
  let leaveDays = 0;
  const start = new Date(`${startDate}T12:00:00`);
  for (let index = 0; index < durationDays; index += 1) {
    const weekday = addDays(start, index).getDay();
    if (weekday !== 0 && weekday !== 6) leaveDays += 1;
  }
  return leaveDays;
}
