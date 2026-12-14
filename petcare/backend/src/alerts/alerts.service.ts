import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { SchedulerRegistry } from '@nestjs/schedule';
import { InjectRepository } from '@nestjs/typeorm';
import { CronJob } from 'cron';
import { In, Repository } from 'typeorm';
import { ClockService } from '../common/clock/clock.service';
import { Clinic } from '../database/entities/clinic.entity';
import { CareRecord } from '../database/entities/care-record.entity';
import { Notification } from '../database/entities/notification.entity';
import { User } from '../database/entities/user.entity';
import { MailService } from '../mail/mail.service';
import {
  AlertCandidate,
  AlertSettings,
  buildDedupeKey,
  getAlertForDueDate,
  parseDaysBefore,
} from './alerts.rules';

export interface AlertRunResult {
  asOf: string;
  clinics: number;
  created: number;
  emailed: number;
}

const formatBrazilianDate = (date: string): string => date.split('-').reverse().join('/');

const buildTexts = (
  petName: string,
  productName: string,
  dueOn: string,
  candidate: AlertCandidate,
): { title: string; message: string } => {
  const date = formatBrazilianDate(dueOn);
  if (candidate.kind === 'upcoming') {
    return {
      title: `${petName}: ${productName} vence em ${candidate.n} ${candidate.n === 1 ? 'dia' : 'dias'}`,
      message: `${productName} de ${petName} vence em ${date}. Agende com a clínica.`,
    };
  }
  if (candidate.kind === 'due_today') {
    return {
      title: `${petName}: ${productName} vence hoje`,
      message: `${productName} de ${petName} vence hoje (${date}).`,
    };
  }
  return {
    title: `${petName}: ${productName} está atrasado`,
    message: `${productName} de ${petName} venceu em ${date} (${candidate.n} ${candidate.n === 1 ? 'dia' : 'dias'} de atraso). Procure a clínica.`,
  };
};

@Injectable()
export class AlertsService implements OnModuleInit {
  private readonly logger = new Logger(AlertsService.name);

  constructor(
    private readonly clock: ClockService,
    private readonly config: ConfigService,
    private readonly mail: MailService,
    private readonly scheduler: SchedulerRegistry,
    @InjectRepository(Clinic) private readonly clinics: Repository<Clinic>,
    @InjectRepository(CareRecord) private readonly careRecords: Repository<CareRecord>,
    @InjectRepository(Notification) private readonly notifications: Repository<Notification>,
    @InjectRepository(User) private readonly users: Repository<User>,
  ) {}

  // O horário vem do .env (ALERT_CRON), por isso o job é registrado aqui e não por decorator
  onModuleInit(): void {
    const expression = this.config.get<string>('ALERT_CRON') ?? '0 6 * * *';
    try {
      const job = CronJob.from({
        cronTime: expression,
        onTick: () => {
          this.run().catch(() => this.logger.error('Falha no job diário de alertas.'));
        },
        start: true,
        timeZone: 'America/Sao_Paulo',
      });
      this.scheduler.addCronJob('daily-alerts', job);
      this.logger.log(`Job diário de alertas agendado: "${expression}".`);
    } catch {
      this.logger.error('ALERT_CRON inválido: o job diário não foi agendado.');
    }
  }

  private getSettings(): AlertSettings {
    return {
      daysBefore: parseDaysBefore(this.config.get<string>('ALERT_DAYS_BEFORE')),
      overdueRepeatDays: Number(this.config.get('ALERT_OVERDUE_REPEAT_DAYS') ?? 7),
      overdueMaxReminders: Number(this.config.get('ALERT_OVERDUE_MAX_REMINDERS') ?? 4),
    };
  }

  // Idempotente: a dedupe_key única impede avisos repetidos se o job rodar duas vezes.
  // Só clínicas ativas e que não sejam a clínica-modelo; só tutores recebem.
  async run(asOf?: string, clinicId?: number): Promise<AlertRunResult> {
    const today = asOf ?? this.clock.today();
    const settings = this.getSettings();
    const clinics = await this.clinics.find({
      where: { isActive: true, isTemplate: false, ...(clinicId ? { id: clinicId } : {}) },
    });

    let created = 0;
    let emailed = 0;
    for (const clinic of clinics) {
      const result = await this.runForClinic(clinic.id, today, settings);
      created += result.created;
      emailed += result.emailed;
    }
    this.logger.log(`Alertas de ${today}: ${created} novos, ${emailed} e-mails.`);
    return { asOf: today, clinics: clinics.length, created, emailed };
  }

  private async runForClinic(
    clinicId: number,
    today: string,
    settings: AlertSettings,
  ): Promise<{ created: number; emailed: number }> {
    // Todos os registros, do mais novo ao mais antigo: só o último de cada produto vale,
    // porque uma aplicação mais nova substitui o vencimento da anterior.
    const records = await this.careRecords.find({
      where: { clinicId },
      relations: { product: true, pet: true },
      order: { appliedOn: 'DESC', id: 'DESC' },
    });

    const latest = new Map<string, CareRecord>();
    records.forEach((record) => {
      const key = `${record.petId}:${record.productId}`;
      if (!latest.has(key)) {
        latest.set(key, record);
      }
    });

    const tutorIds = [...new Set([...latest.values()].map((record) => record.pet.userId))];
    const tutors = tutorIds.length
      ? await this.users.findBy({ clinicId, id: In(tutorIds), role: 'user' })
      : [];
    const tutorsById = new Map(tutors.map((tutor) => [tutor.id, tutor]));

    let created = 0;
    let emailed = 0;
    for (const record of latest.values()) {
      const tutor = tutorsById.get(record.pet.userId);
      if (!tutor || !record.nextDueOn || !record.product.isActive || !tutor.isActive) {
        continue;
      }
      const candidate = getAlertForDueDate(record.nextDueOn, today, settings);
      if (!candidate) {
        continue;
      }

      const texts = buildTexts(record.pet.name, record.product.name, record.nextDueOn, candidate);
      const insert = await this.notifications
        .createQueryBuilder()
        .insert()
        .values({
          clinicId,
          userId: tutor.id,
          petId: record.petId,
          careRecordId: record.id,
          kind: candidate.kind,
          title: texts.title,
          message: texts.message,
          dueOn: record.nextDueOn,
          dedupeKey: buildDedupeKey(record.petId, record.productId, record.nextDueOn, candidate),
        })
        .orIgnore()
        .execute();

      // Ignorado pela chave única = já avisado antes: não reenvia e-mail
      const insertedId = insert.identifiers[0]?.id as number | undefined;
      if (!insertedId || (insert.raw as { affectedRows?: number }).affectedRows === 0) {
        continue;
      }
      created += 1;

      if (tutor.notifyVisitEmail && tutor.email) {
        const sent = await this.mail.send({
          to: tutor.email,
          subject: texts.title,
          text: `${texts.message}\n\nAviso informativo do PetCare. Não substitui o médico-veterinário.`,
        });
        if (sent) {
          await this.notifications.update(insertedId, { emailSentAt: this.clock.now() });
          emailed += 1;
        }
      }
    }
    return { created, emailed };
  }
}
