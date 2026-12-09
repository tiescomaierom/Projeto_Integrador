import { ValueTransformer } from 'typeorm';

export const decimalNumberTransformer: ValueTransformer = {
  to: (value: number): number => value,
  from: (value: string | number | null): number | null =>
    value === null ? null : Number(value),
};
