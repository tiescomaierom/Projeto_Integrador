import { buildDedupeKey, getAlertForDueDate, parseDaysBefore } from './alerts.rules';

const settings = { daysBefore: [7, 1], overdueRepeatDays: 7, overdueMaxReminders: 3 };

describe('getAlertForDueDate', () => {
  it('warns 7 and 1 days before, and only then', () => {
    expect(getAlertForDueDate('2026-12-16', '2026-12-09', settings)).toEqual({
      kind: 'upcoming',
      n: 7,
    });
    expect(getAlertForDueDate('2026-12-10', '2026-12-09', settings)).toEqual({
      kind: 'upcoming',
      n: 1,
    });
    expect(getAlertForDueDate('2026-12-14', '2026-12-09', settings)).toBeNull();
  });

  it('warns on the due day', () => {
    expect(getAlertForDueDate('2026-12-09', '2026-12-09', settings)).toEqual({
      kind: 'due_today',
      n: 0,
    });
  });

  it('warns 1 day late, then every 7 days, up to the maximum', () => {
    const kinds = [1, 2, 7, 8, 15, 22].map((late) => {
      const date = `2026-12-${String(30 - late).padStart(2, '0')}`;
      return getAlertForDueDate(date, '2026-12-30', settings)?.n ?? null;
    });
    // 1 dia (1º aviso), 8 dias (2º), 15 dias (3º); 22 dias passa do máximo de 3
    expect(kinds).toEqual([1, null, null, 8, 15, null]);
  });

  it('crosses the year turn', () => {
    expect(getAlertForDueDate('2027-01-02', '2026-12-26', settings)).toEqual({
      kind: 'upcoming',
      n: 7,
    });
  });
});

describe('buildDedupeKey', () => {
  it('is the same when the job runs twice the same day', () => {
    const candidate = { kind: 'overdue' as const, n: 8 };
    expect(buildDedupeKey(5, 9, '2026-12-01', candidate)).toBe('5:9:2026-12-01:overdue:8');
    expect(buildDedupeKey(5, 9, '2026-12-01', candidate)).toBe(
      buildDedupeKey(5, 9, '2026-12-01', candidate),
    );
  });
});

describe('parseDaysBefore', () => {
  it('reads the env format and ignores invalid parts', () => {
    expect(parseDaysBefore('7, 1')).toEqual([7, 1]);
    expect(parseDaysBefore('x,3,-1')).toEqual([3]);
    expect(parseDaysBefore(undefined)).toEqual([7, 1]);
  });
});
