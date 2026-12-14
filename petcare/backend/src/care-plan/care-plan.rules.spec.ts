import {
  buildCareItems,
  findLifeStage,
  PlanFoodType,
  PlanLifeStage,
  PlanPet,
  PlanProtocol,
  recommendFoods,
  suggestNextDueDate,
} from './care-plan.rules';

const protocol = (overrides: Partial<PlanProtocol> = {}): PlanProtocol => ({
  productId: 1,
  productName: 'Produto de teste',
  productType: 'vaccine',
  isCore: true,
  minAgeDays: 42,
  maxAgeDays: null,
  seriesDoses: 3,
  seriesIntervalDays: 21,
  boosterIntervalDays: 365,
  notes: null,
  sourceReference: 'Fonte de teste',
  ...overrides,
});

const pet: PlanPet = { birthDate: '2026-06-01', sizeCategory: 'medium', specialNeed: null };

describe('suggestNextDueDate', () => {
  it('uses the series interval while the series is incomplete', () => {
    expect(suggestNextDueDate(protocol(), 1, '2026-11-30')).toBe('2026-12-21');
    expect(suggestNextDueDate(protocol(), 2, '2026-12-20')).toBe('2027-01-10');
  });

  it('uses the booster after the series, even across a leap year', () => {
    expect(suggestNextDueDate(protocol(), 3, '2027-03-01')).toBe('2028-02-29');
  });

  it('has no next date without a booster', () => {
    expect(suggestNextDueDate(protocol({ boosterIntervalDays: null }), 3, '2026-11-30')).toBeNull();
  });
});

describe('buildCareItems', () => {
  const today = '2026-12-09';

  it('marks young pets as not eligible and others as pending', () => {
    const young: PlanPet = { ...pet, birthDate: '2026-12-01' };
    expect(buildCareItems(young, [protocol()], [], today)[0].status).toBe('not_yet_eligible');
    expect(buildCareItems(pet, [protocol()], [], today)[0].status).toBe('pending');
  });

  it('skips protocols whose age window has passed without any record', () => {
    expect(buildCareItems(pet, [protocol({ maxAgeDays: 100 })], [], today)).toEqual([]);
  });

  it('computes the status from the confirmed date, which prevails over the suggestion', () => {
    const records = [
      { productId: 1, appliedOn: '2026-12-01', doseNumber: 1, nextDueOn: '2026-12-12' },
    ];
    const [item] = buildCareItems(pet, [protocol()], records, today);
    expect(item.dueOn).toBe('2026-12-12');
    expect(item.status).toBe('due_soon');
  });

  it('suggests the date from the protocol when none was confirmed', () => {
    const records = [{ productId: 1, appliedOn: '2026-11-10', doseNumber: 1, nextDueOn: null }];
    const [item] = buildCareItems(pet, [protocol()], records, today);
    expect(item.dueOn).toBe('2026-12-01');
    expect(item.status).toBe('overdue');
  });

  it('is up to date when the series is complete without booster', () => {
    const records = [{ productId: 1, appliedOn: '2026-11-10', doseNumber: 3, nextDueOn: null }];
    const [item] = buildCareItems(pet, [protocol({ boosterIntervalDays: null })], records, today);
    expect(item.status).toBe('up_to_date');
    expect(item.dueOn).toBeNull();
  });

  it('orders overdue first, then pending, then up to date, core before optional', () => {
    const protocols = [
      protocol({ productId: 1, productName: 'A em dia', isCore: true }),
      protocol({ productId: 2, productName: 'B pendente opcional', isCore: false }),
      protocol({ productId: 3, productName: 'C pendente core', isCore: true }),
      protocol({ productId: 4, productName: 'D atrasado', isCore: false }),
    ];
    const records = [
      { productId: 1, appliedOn: '2026-12-01', doseNumber: 3, nextDueOn: '2027-12-01' },
      { productId: 4, appliedOn: '2026-10-01', doseNumber: 1, nextDueOn: '2026-11-01' },
    ];
    const order = buildCareItems(pet, protocols, records, today).map((item) => item.productId);
    expect(order).toEqual([4, 3, 2, 1]);
  });

  it('only uses the latest record of each product', () => {
    const records = [
      { productId: 1, appliedOn: '2026-01-10', doseNumber: 1, nextDueOn: '2026-02-01' },
      { productId: 1, appliedOn: '2026-12-01', doseNumber: 2, nextDueOn: '2027-01-01' },
    ];
    expect(buildCareItems(pet, [protocol()], records, today)[0].status).toBe('up_to_date');
  });
});

describe('findLifeStage and recommendFoods', () => {
  const stages: PlanLifeStage[] = [
    {
      id: 1,
      name: 'Filhote',
      sizeCategory: null,
      minAgeMonths: 0,
      maxAgeMonths: 11,
      sourceReference: 'f',
    },
    {
      id: 2,
      name: 'Adulto',
      sizeCategory: null,
      minAgeMonths: 12,
      maxAgeMonths: null,
      sourceReference: 'f',
    },
    {
      id: 3,
      name: 'Adulto médio',
      sizeCategory: 'medium',
      minAgeMonths: 12,
      maxAgeMonths: null,
      sourceReference: 'f',
    },
  ];

  it('finds the stage by age, preferring the one for the size', () => {
    expect(findLifeStage(pet, stages, '2026-12-09')?.id).toBe(1);
    expect(findLifeStage({ ...pet, birthDate: '2023-01-01' }, stages, '2026-12-09')?.id).toBe(3);
    expect(
      findLifeStage(
        { ...pet, birthDate: '2023-01-01', sizeCategory: 'large' },
        stages,
        '2026-12-09',
      )?.id,
    ).toBe(2);
  });

  it('returns no stage (and no food) when the catalog has none for the age', () => {
    expect(findLifeStage(pet, [], '2026-12-09')).toBeNull();
    expect(recommendFoods(pet, null, [])).toEqual([]);
  });

  it('scores life stage, size and special need and excludes incompatible foods', () => {
    const foods: PlanFoodType[] = [
      {
        id: 1,
        name: 'Genérica',
        lifeStageId: null,
        sizeCategory: null,
        specialNeed: null,
        description: null,
        feedingNotes: null,
        sourceReference: 's',
      },
      {
        id: 2,
        name: 'Filhote médio',
        lifeStageId: 1,
        sizeCategory: 'medium',
        specialNeed: null,
        description: null,
        feedingNotes: null,
        sourceReference: 's',
      },
      {
        id: 3,
        name: 'Filhote gigante',
        lifeStageId: 1,
        sizeCategory: 'giant',
        specialNeed: null,
        description: null,
        feedingNotes: null,
        sourceReference: 's',
      },
      {
        id: 4,
        name: 'Adulto',
        lifeStageId: 2,
        sizeCategory: null,
        specialNeed: null,
        description: null,
        feedingNotes: null,
        sourceReference: 's',
      },
      {
        id: 5,
        name: 'Pele sensível',
        lifeStageId: 1,
        sizeCategory: null,
        specialNeed: 'Pele sensível',
        description: null,
        feedingNotes: null,
        sourceReference: 's',
      },
    ];
    const stage = stages[0];
    const result = recommendFoods({ ...pet, specialNeed: 'pele sensível' }, stage, foods);
    expect(result.map((food) => [food.id, food.score])).toEqual(
      [
        [2, 5],
        [5, 6 - 0],
        [1, 1],
      ].sort((a, b) => b[1] - a[1]),
    );
    expect(result.some((food) => food.id === 3 || food.id === 4)).toBe(false);
  });
});
