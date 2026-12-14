import { NotFoundException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { DataSource, Repository } from 'typeorm';
import { AuthUser } from '../common/auth/auth-user';
import { ClockService } from '../common/clock/clock.service';
import { Clinic } from '../database/entities/clinic.entity';
import { User } from '../database/entities/user.entity';
import { MailService } from '../mail/mail.service';
import { VetVisit } from '../database/entities/vet-visit.entity';
import { VisitAttachment } from '../database/entities/visit-attachment.entity';
import { PetsService } from '../pets/pets.service';
import { VetVisitsService } from './vet-visits.service';

// Receita: só o admin da clínica e o tutor dono do pet. Qualquer outro recebe 404.
describe('VetVisitsService attachment access', () => {
  const visitFindOneBy = jest.fn();
  const attachmentFindOneBy = jest.fn();
  const findAccessiblePet = jest.fn();
  const service = new VetVisitsService(
    { today: () => '2026-12-09' } as ClockService,
    { findAccessiblePet } as unknown as PetsService,
    {} as DataSource,
    { get: () => './uploads' } as unknown as ConfigService,
    { send: jest.fn() } as unknown as MailService,
    { findOneBy: visitFindOneBy } as unknown as Repository<VetVisit>,
    { findOneBy: attachmentFindOneBy } as unknown as Repository<VisitAttachment>,
    {} as Repository<Clinic>,
    {} as Repository<User>,
  );

  const tutor: AuthUser = { id: 2, role: 'user', clinicId: 10, mustChangePassword: false };

  beforeEach(() => jest.resetAllMocks());

  it('looks up the visit only inside the clinic of the token', async () => {
    visitFindOneBy.mockResolvedValue(null);
    await expect(service.findAttachment(tutor, 7, 1)).rejects.toBeInstanceOf(NotFoundException);
    expect(visitFindOneBy).toHaveBeenCalledWith({ id: 7, clinicId: 10 });
  });

  it('answers 404 when the pet of the visit belongs to another tutor', async () => {
    visitFindOneBy.mockResolvedValue({ id: 7, petId: 5, clinicId: 10 });
    findAccessiblePet.mockRejectedValue(new NotFoundException());
    await expect(service.findAttachment(tutor, 7, 1)).rejects.toBeInstanceOf(NotFoundException);
    expect(attachmentFindOneBy).not.toHaveBeenCalled();
  });

  it('returns the file to the owner, filtered by visit and clinic', async () => {
    visitFindOneBy.mockResolvedValue({ id: 7, petId: 5, clinicId: 10 });
    findAccessiblePet.mockResolvedValue({ id: 5 });
    attachmentFindOneBy.mockResolvedValue({ id: 1, fileName: 'receita.pdf' });
    await expect(service.findAttachment(tutor, 7, 1)).resolves.toMatchObject({ id: 1 });
    expect(attachmentFindOneBy).toHaveBeenCalledWith({ id: 1, vetVisitId: 7, clinicId: 10 });
  });
});
