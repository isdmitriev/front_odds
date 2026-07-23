export function formatStartTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return new Intl.DateTimeFormat('ru-RU', {
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

/** 2.50 -> "2.5", 2.00 -> "2", -1.50 -> "-1.5" */
export function formatParametr(value: number): string {
  return value % 1 === 0 ? String(value) : value.toFixed(2).replace(/0$/, '');
}

export function formatPrice(value: number): string {
  return value.toFixed(2);
}
