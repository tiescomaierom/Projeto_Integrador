import { NotFoundException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Repository } from 'typeorm';
import { Clinic } from '../database/entities/clinic.entity';
import { User } from '../database/entities/user.entity';
import { ClinicsService } from './clinics.service';

const createClinic = (overrides: Partial<Clinic>): Clinic =>
  Object.assign(new Clinic(), {
    id: 1,
    slug: 'clinica-demo',
    name: 'Clínica PetCare',
    logoPath: '/uploads/logo.png',
    isActive: true,
    isTemplate: false,
    ...overrides,
  });

describe('ClinicsService public lookup', () => {
  it('returns only public clinic fields', async () => {
    const clinic = createClinic({ description: 'campo interno', cnpj: '12345678000195' });
    const clinicRepository = {
      findOneBy: jest.fn(async () => clinic),
    } as unknown as Repository<Clinic>;
    const service = new ClinicsService(
      new ConfigService(),
      clinicRepository,
      {} as Repository<User>,
    );

    await expect(service.findPublicBySlug('clinica-demo')).resolves.toEqual({
      slug: 'clinica-demo',
      name: 'Clínica PetCare',
      logoPath: '/uploads/logo.png',
    });
    expect(clinicRepository.findOneBy).toHaveBeenCalledWith({
      slug: 'clinica-demo',
      isActive: true,
      isTemplate: false,
    });
  });

  it.each([
    ['unknown slug', 'clinica-inexistente', null],
    ['inactive clinic', 'clinica-inativa', null],
    ['template clinic', 'catalogo-base', null],
  ])('returns 404 for %s', async (_label, slug, result) => {
    const clinicRepository = {
      findOneBy: jest.fn(async () => result),
    } as unknown as Repository<Clinic>;
    const service = new ClinicsService(
      new ConfigService(),
      clinicRepository,
      {} as Repository<User>,
    );

    await expect(service.findPublicBySlug(slug)).rejects.toBeInstanceOf(NotFoundException);
  });
});
