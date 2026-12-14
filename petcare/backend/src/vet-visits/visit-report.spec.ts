import { buildVisitReportPdf, VisitReportData } from './visit-report';

const data: VisitReportData = {
  clinic: {
    name: 'Clínica Teste',
    cnpj: null,
    phone: '(48) 3333-0000',
    addressLine: 'Rua A, 10',
    city: 'Florianópolis',
    state: 'SC',
  },
  veterinarian: { name: 'Dra. Ana', crmv: '12345', crmvState: 'SC' },
  signature: null,
  tutorName: 'Mariana Souza',
  pet: { name: 'Thor', species: 'Cão', breed: null, birthDate: '2023-04-12' },
  visit: {
    visitedOn: '2026-12-01',
    reason: 'Rotina',
    notes: 'Avaliação geral, ação e acentuação.',
    veterinarianName: 'Dra. Ana',
  },
  hasPrescription: true,
};

describe('buildVisitReportPdf', () => {
  it('generates a valid PDF', async () => {
    const pdf = await buildVisitReportPdf(data);
    expect(pdf.subarray(0, 5).toString('latin1')).toBe('%PDF-');
    expect(pdf.length).toBeGreaterThan(500);
  });

  it('ignores an invalid signature image instead of failing', async () => {
    const pdf = await buildVisitReportPdf({ ...data, signature: Buffer.from('not a png') });
    expect(pdf.subarray(0, 5).toString('latin1')).toBe('%PDF-');
  });
});
