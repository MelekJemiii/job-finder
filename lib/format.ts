export function formatSalary({ min, max, currency }: { min: number; max: number; currency: string }): string {
  if (max <= 0) return 'Salary not listed';
  const money = (n: number) => new Intl.NumberFormat('en', { style: 'currency', currency, maximumFractionDigits: 0 }).format(n);
  return min > 0 && min < max ? `${money(min)} to ${money(max)}` : money(max);
}

export const formatDate = (date: string) => new Date(date).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', timeZone: 'UTC' });
