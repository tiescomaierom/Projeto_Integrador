import { daysUntil } from '../common/rules/date.rules';

// Regras do job diário de alertas: funções puras (sem banco, sem "hoje" interno).

export type AlertKind = 'upcoming' | 'due_today' | 'overdue';

export interface AlertSettings {
  // Dias de antecedência que geram aviso (ex.: 7 e 1)
  daysBefore: number[];
  // Depois do 1º dia de atraso, repete a cada N dias
  overdueRepeatDays: number;
  // Máximo de avisos de atraso por registro
  overdueMaxReminders: number;
}

export interface AlertCandidate {
  kind: AlertKind;
  // 7/1 (upcoming), 0 (due_today) ou dias de atraso (overdue): compõe a dedupe_key
  n: number;
}

// Decide se um vencimento gera aviso hoje. null = nada a avisar.
export const getAlertForDueDate = (
  dueOn: string,
  today: string,
  settings: AlertSettings,
): AlertCandidate | null => {
  const days = daysUntil(dueOn, today);

  if (days > 0) {
    return settings.daysBefore.includes(days) ? { kind: 'upcoming', n: days } : null;
  }
  if (days === 0) {
    return { kind: 'due_today', n: 0 };
  }

  // Atrasado: 1 dia depois e, a partir daí, a cada N dias, até o máximo
  const late = -days;
  const reminderIndex =
    late === 1
      ? 0
      : (late - 1) % settings.overdueRepeatDays === 0
        ? (late - 1) / settings.overdueRepeatDays
        : -1;
  if (reminderIndex < 0 || reminderIndex >= settings.overdueMaxReminders) {
    return null;
  }
  return { kind: 'overdue', n: late };
};

// Chave que impede duplicar aviso quando o job roda duas vezes: petId:productId:dueOn:kind:n
export const buildDedupeKey = (
  petId: number,
  productId: number,
  dueOn: string,
  candidate: AlertCandidate,
): string => `${petId}:${productId}:${dueOn}:${candidate.kind}:${candidate.n}`;

export const parseDaysBefore = (value: string | undefined): number[] =>
  (value ?? '7,1')
    .split(',')
    .map((part) => Number(part.trim()))
    .filter((day) => Number.isInteger(day) && day > 0);
