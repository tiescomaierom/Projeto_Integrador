import { isMatch } from 'date-fns';
import { ValidateBy, ValidationOptions } from 'class-validator';

// Data de calendário real no formato YYYY-MM-DD (recusa 2026-02-30)
export const IsCalendarDate = (options?: ValidationOptions): PropertyDecorator =>
  ValidateBy(
    {
      name: 'isCalendarDate',
      validator: {
        validate: (value: unknown) =>
          typeof value === 'string' &&
          /^\d{4}-\d{2}-\d{2}$/.test(value) &&
          isMatch(value, 'yyyy-MM-dd'),
        defaultMessage: () => 'Informe uma data válida (AAAA-MM-DD).',
      },
    },
    options,
  );
