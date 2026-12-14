import { differenceInCalendarDays, differenceInMonths, parseISO } from 'date-fns';
import { addDaysToDate, DueStatus, getDueStatus } from '../common/rules/date.rules';

// Plano de Cuidados (AGENTS.md §5): funções puras, sem banco e sem "hoje" interno.
// Usa só o catálogo da clínica do pet. Nunca calcula nem exibe dose de medicamento.

export type SizeCategory = 'small' | 'medium' | 'large' | 'giant';
export type CarePlanStatus = 'not_yet_eligible' | 'pending' | DueStatus;

export interface PlanPet {
  birthDate: string;
  sizeCategory: SizeCategory | null;
  specialNeed: string | null;
}

export interface PlanProtocol {
  productId: number;
  productName: string;
  productType: string;
  isCore: boolean;
  minAgeDays: number;
  maxAgeDays: number | null;
  seriesDoses: number;
  seriesIntervalDays: number | null;
  boosterIntervalDays: number | null;
  notes: string | null;
  sourceReference: string;
}

export interface PlanRecord {
  productId: number;
  appliedOn: string;
  doseNumber: number;
  nextDueOn: string | null;
}

export interface PlanLifeStage {
  id: number;
  name: string;
  sizeCategory: SizeCategory | null;
  minAgeMonths: number;
  maxAgeMonths: number | null;
  sourceReference: string;
}

export interface PlanFoodType {
  id: number;
  name: string;
  lifeStageId: number | null;
  sizeCategory: SizeCategory | null;
  specialNeed: string | null;
  description: string | null;
  feedingNotes: string | null;
  sourceReference: string;
}

export interface PlanItem {
  productId: number;
  productName: string;
  productType: string;
  isCore: boolean;
  status: CarePlanStatus;
  dueOn: string | null;
  lastAppliedOn: string | null;
  doseNumber: number | null;
  seriesDoses: number;
  notes: string | null;
  sourceReference: string;
}

export interface PlanFood {
  id: number;
  name: string;
  description: string | null;
  feedingNotes: string | null;
  sourceReference: string;
  score: number;
}

// Próxima data sugerida pelo protocolo: série incompleta usa o intervalo da série;
// série completa usa o reforço; sem reforço, não há próxima data.
export const suggestNextDueDate = (
  protocol: Pick<PlanProtocol, 'seriesDoses' | 'seriesIntervalDays' | 'boosterIntervalDays'>,
  doseNumber: number,
  appliedOn: string,
): string | null => {
  if (doseNumber < protocol.seriesDoses && protocol.seriesIntervalDays) {
    return addDaysToDate(appliedOn, protocol.seriesIntervalDays);
  }
  if (doseNumber >= protocol.seriesDoses && protocol.boosterIntervalDays) {
    return addDaysToDate(appliedOn, protocol.boosterIntervalDays);
  }
  return null;
};

const STATUS_ORDER: CarePlanStatus[] = [
  'overdue',
  'due_today',
  'due_soon',
  'pending',
  'up_to_date',
  'not_yet_eligible',
];

export const buildCareItems = (
  pet: PlanPet,
  protocols: PlanProtocol[],
  records: PlanRecord[],
  today: string,
): PlanItem[] => {
  const ageDays = differenceInCalendarDays(parseISO(today), parseISO(pet.birthDate));

  const items = protocols.flatMap((protocol): PlanItem[] => {
    const last = records
      .filter((record) => record.productId === protocol.productId)
      .sort((a, b) => b.appliedOn.localeCompare(a.appliedOn) || b.doseNumber - a.doseNumber)[0];

    const base = {
      productId: protocol.productId,
      productName: protocol.productName,
      productType: protocol.productType,
      isCore: protocol.isCore,
      seriesDoses: protocol.seriesDoses,
      notes: protocol.notes,
      sourceReference: protocol.sourceReference,
    };

    if (!last) {
      // Passou da faixa de idade do protocolo e nunca aplicou: não se aplica mais
      if (protocol.maxAgeDays !== null && ageDays > protocol.maxAgeDays) {
        return [];
      }
      const status: CarePlanStatus = ageDays < protocol.minAgeDays ? 'not_yet_eligible' : 'pending';
      return [{ ...base, status, dueOn: null, lastAppliedOn: null, doseNumber: null }];
    }

    // A data confirmada pelo veterinário prevalece sobre a sugerida pelo protocolo
    const dueOn = last.nextDueOn ?? suggestNextDueDate(protocol, last.doseNumber, last.appliedOn);
    return [
      {
        ...base,
        status: dueOn ? getDueStatus(dueOn, today) : 'up_to_date',
        dueOn,
        lastAppliedOn: last.appliedOn,
        doseNumber: last.doseNumber,
      },
    ];
  });

  return items.sort(
    (a, b) =>
      STATUS_ORDER.indexOf(a.status) - STATUS_ORDER.indexOf(b.status) ||
      Number(b.isCore) - Number(a.isCore) ||
      (a.dueOn ?? '9999').localeCompare(b.dueOn ?? '9999') ||
      a.productName.localeCompare(b.productName),
  );
};

// Estágio de vida pela idade em meses; o específico do porte vence o genérico
export const findLifeStage = (
  pet: PlanPet,
  stages: PlanLifeStage[],
  today: string,
): PlanLifeStage | null => {
  const months = Math.max(0, differenceInMonths(parseISO(today), parseISO(pet.birthDate)));
  const matching = stages.filter(
    (stage) =>
      months >= stage.minAgeMonths &&
      (stage.maxAgeMonths === null || months <= stage.maxAgeMonths) &&
      (stage.sizeCategory === null || stage.sizeCategory === pet.sizeCategory),
  );
  return (
    matching.find((stage) => stage.sizeCategory !== null) ??
    matching.find((stage) => stage.sizeCategory === null) ??
    null
  );
};

// Pontuação (AGENTS.md §5): +3 estágio de vida, +2 porte (+1 se vale para qualquer),
// +2 necessidade especial. Sempre tipos de ração, nunca marcas.
export const recommendFoods = (
  pet: PlanPet,
  stage: PlanLifeStage | null,
  foods: PlanFoodType[],
  limit = 3,
): PlanFood[] => {
  if (!stage) {
    return [];
  }
  const need = pet.specialNeed?.trim().toLowerCase() ?? null;

  return foods
    .filter(
      (food) =>
        (food.lifeStageId === null || food.lifeStageId === stage.id) &&
        (food.sizeCategory === null || food.sizeCategory === pet.sizeCategory) &&
        (food.specialNeed === null || food.specialNeed.trim().toLowerCase() === need),
    )
    .map((food) => ({
      id: food.id,
      name: food.name,
      description: food.description,
      feedingNotes: food.feedingNotes,
      sourceReference: food.sourceReference,
      score:
        (food.lifeStageId === stage.id ? 3 : 0) +
        (food.sizeCategory === null ? 1 : 2) +
        (food.specialNeed !== null ? 2 : 0),
    }))
    .sort((a, b) => b.score - a.score || a.name.localeCompare(b.name))
    .slice(0, limit);
};
