import 'reflect-metadata';
import { plainToInstance, Type } from 'class-transformer';
import { IsInt, IsNotEmpty, IsString, Max, Min, validateSync } from 'class-validator';

// Variáveis que a API exige para subir. Cards futuros acrescentam as suas aqui.
export class EnvironmentVariables {
  @IsString()
  @IsNotEmpty()
  DB_HOST!: string;

  // O .env só tem texto: @Type converte para número antes de validar
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(65535)
  DB_PORT!: number;

  @IsString()
  @IsNotEmpty()
  DB_NAME!: string;

  @IsString()
  @IsNotEmpty()
  DB_USER!: string;

  @IsString()
  @IsNotEmpty()
  DB_PASSWORD!: string;
}

export const validateEnv = (config: Record<string, unknown>): EnvironmentVariables => {
  const variables = plainToInstance(EnvironmentVariables, config);
  const errors = validateSync(variables);

  if (errors.length > 0) {
    // Só os NOMES entram na mensagem, para nenhum segredo ir parar no log
    const names = errors.map((error) => error.property).join(', ');
    throw new Error(
      `Variáveis de ambiente ausentes ou inválidas: ${names}. Confira o arquivo .env.`,
    );
  }

  return variables;
};
