import { ValidateBy, ValidationOptions } from 'class-validator';
import { isValidCpf } from '../rules/cpf.rules';

export const IsCpf = (options?: ValidationOptions): PropertyDecorator =>
  ValidateBy(
    {
      name: 'isCpf',
      validator: {
        validate: (value: unknown) => typeof value === 'string' && isValidCpf(value),
        defaultMessage: () => 'Informe um CPF válido.',
      },
    },
    options,
  );
