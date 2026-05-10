const dateKeyFormatter = new Intl.DateTimeFormat('en-CA', {
  year: 'numeric',
  month: '2-digit',
  day: '2-digit'
});

export function toDateKey(date = new Date()): string {
  return dateKeyFormatter.format(date);
}

export function parseDateKey(dateKey: string): Date {
  const [year, month, day] = dateKey.split('-').map(Number);
  return new Date(year, month - 1, day, 12, 0, 0, 0);
}

export function addDays(date: Date, days: number): Date {
  const next = new Date(date);
  next.setDate(next.getDate() + days);
  return next;
}

export function startOfWeek(date = new Date()): Date {
  const start = new Date(date);
  const day = start.getDay();
  const diff = day === 0 ? -6 : 1 - day;
  start.setDate(start.getDate() + diff);
  start.setHours(12, 0, 0, 0);
  return start;
}

export function endOfWeek(date = new Date()): Date {
  return addDays(startOfWeek(date), 6);
}

export function getLastNDays(count: number, endDate = new Date()): string[] {
  const end = parseDateKey(toDateKey(endDate));
  return Array.from({ length: count }, (_, index) => {
    const offset = index - (count - 1);
    return toDateKey(addDays(end, offset));
  });
}

export function isDateKeyBetween(dateKey: string, startKey: string, endKey: string): boolean {
  return dateKey >= startKey && dateKey <= endKey;
}

export function formatReadableDate(dateKey: string): string {
  return new Intl.DateTimeFormat('en', {
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  }).format(parseDateKey(dateKey));
}
