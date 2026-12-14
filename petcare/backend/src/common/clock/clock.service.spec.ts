import { ClockService, toSaoPauloDate } from './clock.service';

describe('ClockService', () => {
  it('23:30 in São Paulo is still the same day (02:30 UTC of the next day)', () => {
    expect(toSaoPauloDate(new Date('2026-12-10T02:30:00Z'))).toBe('2026-12-09');
  });

  it('midnight in São Paulo starts the new day', () => {
    expect(toSaoPauloDate(new Date('2026-12-10T03:00:00Z'))).toBe('2026-12-10');
  });

  it('today() uses now()', () => {
    const clock = new ClockService();
    jest.spyOn(clock, 'now').mockReturnValue(new Date('2027-01-01T02:59:00Z'));

    expect(clock.today()).toBe('2026-12-31');
  });
});
