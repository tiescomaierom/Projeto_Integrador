import { addDays, differenceInCalendarDays, differenceInMonths, format, parseISO } from 'date-fns';

// Regras de data: funções puras. "Hoje" sempre chega por parâmetro (ClockService),
// nunca por new Date() aqui dentro. Datas trafegam como texto YYYY-MM-DD.

export type DueStatus = 'up_to_date' | 'due_soon' | 'due_today' | 'overdue';

export const DUE_SOON_DAYS = 7;

export const isFutureDate = (date: string, today: string): boolean =>
  differenceInCalendarDays(parseISO(date), parseISO(today)) > 0;

// Meses completos de vida. Para quem nasceu no dia 31, o último dia de um mês
// mais curto já conta como mês completo (regra do date-fns).
export const ageInMonths = (birthDate: string, today: string): number =>
  Math.max(0, differenceInMonths(parseISO(today), parseISO(birthDate)));

export const daysUntil = (date: string, today: string): number =>
  differenceInCalendarDays(parseISO(date), parseISO(today));

export const getDueStatus = (nextDueOn: string, today: string): DueStatus => {
  const days = daysUntil(nextDueOn, today);
  if (days < 0) {
    return 'overdue';
  }
  if (days === 0) {
    return 'due_today';
  }
  return days <= DUE_SOON_DAYS ? 'due_soon' : 'up_to_date';
};

// Soma dias de calendário (trata mês curto, virada de ano e ano bissexto)
export const addDaysToDate = (date: string, days: number): string =>
  format(addDays(parseISO(date), days), 'yyyy-MM-dd');
