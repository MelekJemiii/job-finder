export function formatSalary({ min, max, currency }: { min: number; max: number; currency: string }, short = false): string {
  if (max <= 0) return short ? 'Not listed' : 'Salary not listed';
  if (short) {
    const sign = { EUR: '€', USD: '$', GBP: '£' }[currency] ?? '';
    const k = (n: number) => Math.round(n / 1000);
    return `${sign}${min > 0 && min < max ? `${k(min)} to ` : ''}${k(max)}k${sign ? '' : ` ${currency}`}`;
  }
  const money = (n: number) => new Intl.NumberFormat('en', { style: 'currency', currency, maximumFractionDigits: 0 }).format(n);
  return min > 0 && min < max ? `${money(min)} to ${money(max)}` : money(max);
}

export const formatDate = (date: string) => new Date(date).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', timeZone: 'UTC' });
