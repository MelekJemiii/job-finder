export function formatSalary(min: number, max: number, currency = 'USD'): string {
  if (max <= 0) return 'Salary not listed';
  const fmt = (n: number) => n >= 1000 ? `${(n / 1000).toFixed(0)}k` : `${n}`;
  return `${currency} ${fmt(min)} – ${fmt(max)}`;
}

export function formatDate(date: Date | string): string {
  return new Date(date).toLocaleDateString('en-US', {
    month: 'short', day: 'numeric', year: 'numeric',
  });
}

export function truncate(str: string, max = 120): string {
  return str.length > max ? str.slice(0, max) + '…' : str;
}

export function capitalize(str: string): string {
  return str.charAt(0).toUpperCase() + str.slice(1);
}

export function getInitials(name: string): string {
  return name.split(' ').map((w) => w[0]).join('').toUpperCase().slice(0, 2);
}
