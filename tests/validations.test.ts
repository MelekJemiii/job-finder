import { expect, it } from 'vitest';
import { jobUpdateSchema } from '@/lib/validations';
import { formatSalary } from '@/utils/formatters';

it('an update only changes the fields that were sent', () => {
  // Regression: defaults wiped the skills and re-opened closed jobs.
  expect(jobUpdateSchema.parse({ title: 'New title' })).toEqual({ title: 'New title' });
});

it('does not invent a salary', () => {
  expect(formatSalary(0, 0)).toBe('Salary not listed');
  expect(formatSalary(50000, 90000, 'EUR')).toBe('EUR 50k – 90k');
});
