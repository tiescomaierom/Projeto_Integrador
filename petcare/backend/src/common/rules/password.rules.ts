// Senha provisória: 12 caracteres, sem os que se confundem (0/O, 1/l/I).
export const TEMPORARY_PASSWORD_LENGTH = 12;
export const TEMPORARY_PASSWORD_ALPHABET =
  'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789';

// randomInt é injetado: em produção vem de node:crypto, nos testes é previsível
export const generateTemporaryPassword = (randomInt: (max: number) => number): string =>
  Array.from(
    { length: TEMPORARY_PASSWORD_LENGTH },
    () => TEMPORARY_PASSWORD_ALPHABET[randomInt(TEMPORARY_PASSWORD_ALPHABET.length)],
  ).join('');
