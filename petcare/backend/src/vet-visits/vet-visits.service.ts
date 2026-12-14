import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { AuthUser, requireClinicId } from '../common/auth/auth-user';
import { ClockService } from '../common/clock/clock.service';
import { isFutureDate } from '../common/rules/date.rules';
import { Notification } from '../database/entities/notification.entity';
import { readSignatureFile } from '../clinics/signature-storage';
import { Clinic } from '../database/entities/clinic.entity';
import { User } from '../database/entities/user.entity';
import { MailService } from '../mail/mail.service';
import { VetVisit } from '../database/entities/vet-visit.entity';
import { VisitAttachment } from '../database/entities/visit-attachment.entity';
import { PetsService } from '../pets/pets.service';
import { CreateVetVisitDto } from './dto/create-vet-visit.dto';
import { buildVisitReportPdf } from './visit-report';
import { buildPrescriptionFileName, checkPrescriptionFile } from './prescription.rules';

export interface VetVisitView {
  id: number;
  petId: number;
  visitedOn: string;
  reason: string | null;
  notes: string | null;
  veterinarianName: string;
  attachments: { id: number; fileName: string; sizeBytes: number }[];
}

const PRESCRIPTION_ERRORS = {
  empty: 'O arquivo da receita está vazio.',
  too_large: 'A receita deve ter no máximo 2 MB.',
  not_pdf: 'A receita deve ser um arquivo PDF.',
} as const;

@Injectable()
export class VetVisitsService {
  constructor(
    private readonly clock: ClockService,
    private readonly petsService: PetsService,
    private readonly dataSource: DataSource,
    private readonly config: ConfigService,
    private readonly mail: MailService,
    @InjectRepository(VetVisit) private readonly visits: Repository<VetVisit>,
    @InjectRepository(VisitAttachment) private readonly attachments: Repository<VisitAttachment>,
    @InjectRepository(Clinic) private readonly clinics: Repository<Clinic>,
    @InjectRepository(User) private readonly users: Repository<User>,
  ) {}

  async create(
    user: AuthUser,
    petId: number,
    dto: CreateVetVisitDto,
    prescription?: Buffer,
  ): Promise<VetVisitView> {
    const pet = await this.petsService.findAccessiblePet(user, petId);

    if (isFutureDate(dto.visitedOn, this.clock.today())) {
      throw new BadRequestException('A data da consulta não pode ser futura.');
    }
    if (prescription) {
      const check = checkPrescriptionFile(prescription);
      if (check !== 'ok') {
        throw new BadRequestException(PRESCRIPTION_ERRORS[check]);
      }
    }

    // Consulta, anexo e aviso ao tutor gravados juntos: ou tudo, ou nada
    const view = await this.dataSource.transaction(async (manager) => {
      const visit = await manager.save(
        manager.create(VetVisit, {
          clinicId: pet.clinicId,
          petId: pet.id,
          visitedOn: dto.visitedOn,
          reason: dto.reason?.trim() || null,
          notes: dto.notes.trim(),
          veterinarianName: dto.veterinarianName.trim(),
        }),
      );

      const view: VetVisitView = {
        id: visit.id,
        petId: visit.petId,
        visitedOn: visit.visitedOn,
        reason: visit.reason,
        notes: visit.notes,
        veterinarianName: visit.veterinarianName,
        attachments: [],
      };

      if (!prescription) {
        return view;
      }

      const attachment = await manager.save(
        manager.create(VisitAttachment, {
          clinicId: pet.clinicId,
          vetVisitId: visit.id,
          fileName: buildPrescriptionFileName(visit.id, visit.visitedOn),
          sizeBytes: prescription.length,
          content: prescription,
        }),
      );

      // Aviso no painel do tutor: receita disponível no histórico
      await manager.save(
        manager.create(Notification, {
          clinicId: pet.clinicId,
          userId: pet.userId,
          petId: pet.id,
          careRecordId: null,
          kind: 'document_available',
          title: `Receita disponível: ${pet.name}`,
          message: `A receita da consulta de ${visit.visitedOn} está no histórico de ${pet.name}.`,
          dueOn: null,
          dedupeKey: `visit:${visit.id}:document_available`,
        }),
      );

      view.attachments.push({
        id: attachment.id,
        fileName: attachment.fileName,
        sizeBytes: attachment.sizeBytes,
      });
      return view;
    });

    await this.sendSummaryEmail(pet.clinicId, pet.userId, pet.name, view, prescription);
    return view;
  }

  // Resumo da consulta por e-mail, se o tutor optou (D-016). Falha de envio não derruba o registro.
  private async sendSummaryEmail(
    clinicId: number,
    tutorId: number,
    petName: string,
    view: VetVisitView,
    prescription?: Buffer,
  ): Promise<void> {
    const tutor = await this.users.findOneBy({ id: tutorId, clinicId });
    if (!tutor?.notifyVisitEmail || !tutor.email) {
      return;
    }
    const clinic = await this.clinics.findOneBy({ id: clinicId });
    const sent = await this.mail.send({
      to: tutor.email,
      subject: `Resumo da consulta de ${petName}`,
      text:
        `Consulta de ${petName} em ${view.visitedOn.split('-').reverse().join('/')}` +
        `${clinic ? ` na ${clinic.name}` : ''}.\n\n` +
        `Veterinário(a): ${view.veterinarianName}\n\n${view.notes ?? ''}\n\n` +
        (prescription
          ? 'A receita segue em anexo e também fica no histórico do pet no PetCare.\n\n'
          : '') +
        'Aviso informativo. Não substitui o médico-veterinário.',
      attachment: prescription
        ? { fileName: view.attachments[0]?.fileName ?? 'receita.pdf', content: prescription }
        : undefined,
    });
    if (sent && view.attachments.length > 0) {
      await this.dataSource
        .getRepository(Notification)
        .update({ dedupeKey: `visit:${view.id}:document_available` }, { emailSentAt: new Date() });
    }
  }

  // PDF do atendimento gerado na hora: mesmo acesso da receita (admin da clínica ou tutor dono)
  async buildReport(
    user: AuthUser,
    visitId: number,
  ): Promise<{ fileName: string; content: Buffer }> {
    const clinicId = requireClinicId(user);
    const visit = await this.visits.findOneBy({ id: visitId, clinicId });
    if (!visit) {
      throw new NotFoundException('Atendimento não encontrado.');
    }
    const pet = await this.petsService.findAccessiblePet(user, visit.petId).catch(() => {
      throw new NotFoundException('Atendimento não encontrado.');
    });

    const [clinic, tutor, responsible, attachmentCount] = await Promise.all([
      this.clinics.findOneByOrFail({ id: clinicId }),
      this.users.findOneBy({ id: pet.userId, clinicId }),
      // Veterinário responsável = admin ativo da clínica (o primeiro cadastrado)
      this.users.findOne({
        where: { clinicId, role: 'admin', isActive: true },
        order: { id: 'ASC' },
      }),
      this.attachments.countBy({ vetVisitId: visit.id, clinicId }),
    ]);
    const signature = await readSignatureFile(
      this.config.get<string>('UPLOADS_DIR') ?? './uploads',
      responsible?.signaturePath ?? null,
    );

    const content = await buildVisitReportPdf({
      clinic,
      veterinarian: responsible,
      signature,
      tutorName: tutor?.name ?? '',
      pet: {
        name: pet.name,
        species: pet.species.name,
        breed: pet.breed?.name ?? null,
        birthDate: pet.birthDate,
      },
      visit,
      hasPrescription: attachmentCount > 0,
    });
    return { fileName: `atendimento-${visit.id}-${visit.visitedOn}.pdf`, content };
  }

  // Download da receita: admin da clínica ou tutor dono do pet; qualquer outro recebe 404
  async findAttachment(
    user: AuthUser,
    visitId: number,
    attachmentId: number,
  ): Promise<VisitAttachment> {
    const clinicId = requireClinicId(user);
    const visit = await this.visits.findOneBy({ id: visitId, clinicId });
    if (!visit) {
      throw new NotFoundException('Arquivo não encontrado.');
    }
    // Confere a posse do pet (para o tutor, também o dono)
    await this.petsService.findAccessiblePet(user, visit.petId).catch(() => {
      throw new NotFoundException('Arquivo não encontrado.');
    });

    const attachment = await this.attachments.findOneBy({
      id: attachmentId,
      vetVisitId: visit.id,
      clinicId,
    });
    if (!attachment) {
      throw new NotFoundException('Arquivo não encontrado.');
    }
    return attachment;
  }
}
