import { Injectable } from '@nestjs/common';

export const APP_TIME_ZONE = 'America/Sao_Paulo';

// Converte um instante para a data (YYYY-MM-DD) no fuso de São Paulo
export const toSaoPauloDate = (instant: Date): string =>
  new Intl.DateTimeFormat('en-CA', {
    timeZone: APP_TIME_ZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(instant);

// Única fonte de "hoje" da API. As regras recebem o valor por parâmetro.
@Injectable()
export class ClockService {
  now(): Date {
    return new Date();
  }

  today(): string {
    return toSaoPauloDate(this.now());
  }
}
