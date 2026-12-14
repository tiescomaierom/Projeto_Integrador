import { isValidCpf, maskCpf, normalizeCpf } from './cpf.rules';

describe('cpf rules', () => {
  it('normalizes formatted CPFs to digits', () => {
    expect(normalizeCpf('529.982.247-25')).toBe('52998224725');
  });

  it.each(['529.982.247-25', '52998224725', '111.444.777-35'])(
    'accepts the valid CPF %s',
    (cpf) => {
      expect(isValidCpf(cpf)).toBe(true);
    },
  );

  it.each(['529.982.247-24', '111.111.111-11', '123', '', '5299822472a'])(
    'rejects the invalid CPF "%s"',
    (cpf) => {
      expect(isValidCpf(cpf)).toBe(false);
    },
  );

  it('masks the first three and the check digits', () => {
    expect(maskCpf('52998224725')).toBe('***.982.247-**');
    expect(maskCpf(null)).toBeNull();
  });
});
