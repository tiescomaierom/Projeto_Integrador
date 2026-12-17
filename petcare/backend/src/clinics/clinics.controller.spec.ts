import type { Response } from 'express';
import { PublicClinicDto } from './dto/public-clinic.dto';
import { ClinicsController } from './clinics.controller';
import { ClinicsService } from './clinics.service';

describe('ClinicsController public lookup', () => {
  it('sets an ETag for the public clinic response', async () => {
    const clinic = new PublicClinicDto('clinica-demo', 'Clínica PetCare', null);
    const clinicsService = {
      findPublicBySlug: jest.fn(async () => clinic),
    } as unknown as ClinicsService;
    const controller = new ClinicsController(clinicsService);
    const setHeader = jest.fn();
    const response = { setHeader } as unknown as Response;

    await expect(controller.findPublic('clinica-demo', response)).resolves.toBe(clinic);
    expect(setHeader).toHaveBeenCalledWith('ETag', expect.stringMatching(/^".+"$/));
  });
});
