import 'reflect-metadata';
import { plainToInstance, Type } from 'class-transformer';
import {
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Matches,
  Max,
  Min,
  MinLength,
  validateSync,
} from 'class-validator';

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

  // Assina os tokens de login: precisa ser longo e aleatório
  @IsString()
  @MinLength(32)
  JWT_SECRET!: string;

  @IsOptional()
  @Matches(/^\d+[smhd]$/)
  JWT_EXPIRES_IN: string = '1h';

  // E-mail via Resend (D-016). Sem chave, a API funciona e apenas não envia e-mails.
  @IsOptional()
  @IsString()
  RESEND_API_KEY?: string;

  @IsOptional()
  @IsString()
  MAIL_FROM?: string;

  // Job diário de alertas (AGENTS.md §5)
  @IsOptional()
  @IsString()
  ALERT_CRON: string = '0 6 * * *';

  @IsOptional()
  @Matches(/^\d+(\s*,\s*\d+)*$/)
  ALERT_DAYS_BEFORE: string = '7,1';

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  ALERT_OVERDUE_REPEAT_DAYS: number = 7;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  ALERT_OVERDUE_MAX_REMINDERS: number = 4;

  // Pasta das assinaturas enviadas (no Docker é um volume)
  @IsOptional()
  @IsString()
  UPLOADS_DIR: string = './uploads';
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
