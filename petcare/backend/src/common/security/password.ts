import { randomInt, randomUUID } from 'node:crypto';
import { compare, hash, hashSync } from 'bcryptjs';
import { generateTemporaryPassword } from '../rules/password.rules';

const BCRYPT_ROUNDS = 10;

// Hash de um valor aleatório, criado uma vez ao subir a API (usado no login)
export const DUMMY_PASSWORD_HASH = hashSync(randomUUID(), BCRYPT_ROUNDS);

export const hashPassword = (password: string): Promise<string> => hash(password, BCRYPT_ROUNDS);

export const verifyPassword = (password: string, passwordHash: string): Promise<boolean> =>
  compare(password, passwordHash);

// Gerada com o gerador criptográfico do Node e exibida uma única vez
export const createTemporaryPassword = (): string =>
  generateTemporaryPassword((max) => randomInt(max));
