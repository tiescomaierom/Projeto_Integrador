import { randomUUID } from 'node:crypto';
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { isSafeSignatureName } from './signature.rules';

// Assinaturas ficam em arquivos (pasta UPLOADS_DIR, que no Docker é um volume).
// O banco guarda só o nome gerado em users.signature_path.
const signaturesDir = (uploadsDir: string): string => join(uploadsDir, 'signatures');

export const saveSignatureFile = async (uploadsDir: string, content: Buffer): Promise<string> => {
  const name = `${randomUUID()}.png`;
  await mkdir(signaturesDir(uploadsDir), { recursive: true });
  await writeFile(join(signaturesDir(uploadsDir), name), content);
  return name;
};

// null quando não há arquivo (ex.: o banco é compartilhado, mas a pasta é de cada máquina)
export const readSignatureFile = async (
  uploadsDir: string,
  name: string | null,
): Promise<Buffer | null> => {
  if (!name || !isSafeSignatureName(name)) {
    return null;
  }
  try {
    return await readFile(join(signaturesDir(uploadsDir), name));
  } catch {
    return null;
  }
};

export const deleteSignatureFile = async (uploadsDir: string, name: string | null) => {
  if (name && isSafeSignatureName(name)) {
    await rm(join(signaturesDir(uploadsDir), name), { force: true });
  }
};
