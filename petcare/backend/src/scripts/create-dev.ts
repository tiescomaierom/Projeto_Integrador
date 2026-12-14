import 'reflect-metadata';
import { DataSource, IsNull } from 'typeorm';
import { hashPassword } from '../common/security/password';
import { databaseOptions } from '../database/database.options';
import { User } from '../database/entities/user.entity';

// Cria (ou atualiza a senha do) primeiro dev a partir de DEV_EMAIL e DEV_PASSWORD do .env.
// Nunca imprime a senha. Uso: npm run create-dev
const main = async (): Promise<void> => {
  const email = process.env.DEV_EMAIL?.trim().toLowerCase();
  const password = process.env.DEV_PASSWORD;
  if (!email || !password) {
    throw new Error('Defina DEV_EMAIL e DEV_PASSWORD no .env.');
  }
  if (password.length < 8) {
    throw new Error('DEV_PASSWORD precisa ter pelo menos 8 caracteres.');
  }

  const dataSource = await new DataSource(databaseOptions).initialize();
  try {
    const users = dataSource.getRepository(User);
    const existing = await users.findOneBy({ email, clinicId: IsNull(), role: 'dev' });
    const passwordHash = await hashPassword(password);

    if (existing) {
      await users.update(existing.id, { passwordHash, mustChangePassword: false, isActive: true });
      console.log('Dev já existia: senha atualizada.');
      return;
    }

    await users.save(
      users.create({
        clinicId: null,
        name: 'Dev PetCare',
        email,
        role: 'dev',
        passwordHash,
        mustChangePassword: false,
        isActive: true,
      }),
    );
    console.log('Dev criado com sucesso.');
  } finally {
    await dataSource.destroy();
  }
};

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : 'Erro ao criar o dev.');
  process.exit(1);
});
