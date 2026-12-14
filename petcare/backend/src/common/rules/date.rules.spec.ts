import { addDays, format, parseISO } from 'date-fns';
import { addDaysToDate, ageInMonths, daysUntil, getDueStatus, isFutureDate } from './date.rules';

const plusDays = (date: string, days: number): string =>
  format(addDays(parseISO(date), days), 'yyyy-MM-dd');

describe('calendar arithmetic used by the rules', () => {
  it.each([
    ['2026-11-30', 21, '2026-12-21'],
    ['2026-12-20', 21, '2027-01-10'],
    ['2027-03-01', 365, '2028-02-29'],
  ])('%s + %i days = %s', (start, days, expected) => {
    expect(plusDays(start, days)).toBe(expected);
    expect(daysUntil(expected, start)).toBe(days);
  });
});

describe('isFutureDate', () => {
  it('accepts today and past dates', () => {
    expect(isFutureDate('2026-12-09', '2026-12-09')).toBe(false);
    expect(isFutureDate('2026-12-08', '2026-12-09')).toBe(false);
  });

  it('rejects tomorrow', () => {
    expect(isFutureDate('2026-12-10', '2026-12-09')).toBe(true);
  });
});

describe('ageInMonths', () => {
  it('counts complete months', () => {
    expect(ageInMonths('2026-01-15', '2026-03-14')).toBe(1);
    expect(ageInMonths('2026-01-15', '2026-03-15')).toBe(2);
  });

  it('handles a birth date on the 31st', () => {
    expect(ageInMonths('2026-01-31', '2026-02-27')).toBe(0);
    expect(ageInMonths('2026-01-31', '2026-02-28')).toBe(1);
    expect(ageInMonths('2026-01-31', '2026-03-30')).toBe(1);
    expect(ageInMonths('2026-01-31', '2026-03-31')).toBe(2);
  });

  it('never returns a negative age', () => {
    expect(ageInMonths('2027-01-01', '2026-12-09')).toBe(0);
  });
});

describe('getDueStatus', () => {
  const today = '2026-12-09';

  it.each([
    ['2026-12-08', 'overdue'],
    ['2026-12-09', 'due_today'],
    ['2026-12-10', 'due_soon'],
    ['2026-12-16', 'due_soon'],
    ['2026-12-17', 'up_to_date'],
  ])('a due date on %s is %s', (dueOn, status) => {
    expect(getDueStatus(dueOn, today)).toBe(status);
  });
});

describe('addDaysToDate', () => {
  it('handles short months, year turn and leap years', () => {
    expect(addDaysToDate('2026-11-30', 21)).toBe('2026-12-21');
    expect(addDaysToDate('2026-12-20', 21)).toBe('2027-01-10');
    expect(addDaysToDate('2027-03-01', 365)).toBe('2028-02-29');
  });
});
