import { randomInt } from 'node:crypto';
import {
  generateTemporaryPassword,
  TEMPORARY_PASSWORD_ALPHABET,
  TEMPORARY_PASSWORD_LENGTH,
} from './password.rules';

describe('generateTemporaryPassword', () => {
  it('has 12 characters from the unambiguous alphabet', () => {
    const password = generateTemporaryPassword((max) => randomInt(max));

    expect(password).toHaveLength(TEMPORARY_PASSWORD_LENGTH);
    password.split('').forEach((char) => expect(TEMPORARY_PASSWORD_ALPHABET).toContain(char));
  });

  it('never uses ambiguous characters', () => {
    expect(TEMPORARY_PASSWORD_ALPHABET).not.toMatch(/[0O1lI]/);
  });

  it('uses the random source for every character', () => {
    expect(generateTemporaryPassword(() => 0)).toBe('A'.repeat(TEMPORARY_PASSWORD_LENGTH));
  });
});
