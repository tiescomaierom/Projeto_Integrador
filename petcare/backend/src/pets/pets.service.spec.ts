import { NotFoundException } from '@nestjs/common';
import { Repository } from 'typeorm';
import { AuthUser } from '../common/auth/auth-user';
import { ClockService } from '../common/clock/clock.service';
import { Pet } from '../database/entities/pet.entity';
import { PetsService } from './pets.service';

// Isolamento (AGENTS.md §7.12): a busca do pet sempre filtra a clínica do token
// e, para o tutor, também o dono. Sem resultado, a resposta é 404.
describe('PetsService isolation', () => {
  const findOne = jest.fn();
  const petsRepository = { findOne } as unknown as Repository<Pet>;
  // Repositórios que este teste não usa
  const unused = {} as never;
  const service = new PetsService(
    { today: () => '2026-12-09' } as ClockService,
    petsRepository,
    unused,
    unused,
    unused,
    unused,
    unused,
    unused,
    unused,
  );

  const adminClinicA: AuthUser = { id: 1, role: 'admin', clinicId: 10, mustChangePassword: false };
  const tutorClinicA: AuthUser = { id: 2, role: 'user', clinicId: 10, mustChangePassword: false };

  beforeEach(() => findOne.mockReset());

  it('filters by the clinic of the token for the admin', async () => {
    findOne.mockResolvedValue({ id: 5 });
    await service.findAccessiblePet(adminClinicA, 5);
    expect(findOne.mock.calls[0][0].where).toEqual({ id: 5, clinicId: 10 });
  });

  it('filters by clinic and owner for the tutor', async () => {
    findOne.mockResolvedValue({ id: 5 });
    await service.findAccessiblePet(tutorClinicA, 5);
    expect(findOne.mock.calls[0][0].where).toEqual({ id: 5, clinicId: 10, userId: 2 });
  });

  it('answers 404 when the pet belongs to another clinic (not found with the filter)', async () => {
    findOne.mockResolvedValue(null);
    await expect(service.findAccessiblePet(adminClinicA, 99)).rejects.toBeInstanceOf(
      NotFoundException,
    );
  });

  it('answers 404 for a token without clinic (dev never sees pets)', async () => {
    const dev: AuthUser = { id: 3, role: 'dev', clinicId: null, mustChangePassword: false };
    await expect(service.findAccessiblePet(dev, 5)).rejects.toBeInstanceOf(NotFoundException);
    expect(findOne).not.toHaveBeenCalled();
  });
});
