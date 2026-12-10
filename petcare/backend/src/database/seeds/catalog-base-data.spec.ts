import { requireDogAdultSizeStages } from '../migrations/seed-catalog-base-1796770002000';

describe('requireDogAdultSizeStages', () => {
  it('accepts one adult stage for each supported size', () => {
    const stages = [
      { sizeCategory: 'small' as const },
      { sizeCategory: 'medium' as const },
      { sizeCategory: 'large' as const },
      { sizeCategory: 'giant' as const },
    ];

    expect(requireDogAdultSizeStages(stages)).toBe(stages);
  });

  it('rejects missing or duplicate adult size stages', () => {
    expect(() =>
      requireDogAdultSizeStages([
        { sizeCategory: 'small' as const },
        { sizeCategory: 'medium' as const },
        { sizeCategory: 'large' as const },
      ]),
    ).toThrow('requires all four adult size stages');

    expect(() =>
      requireDogAdultSizeStages([
        { sizeCategory: 'small' as const },
        { sizeCategory: 'medium' as const },
        { sizeCategory: 'large' as const },
        { sizeCategory: 'large' as const },
      ]),
    ).toThrow('requires all four adult size stages');
  });
});
