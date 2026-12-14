import {
  MAX_PRESCRIPTION_BYTES,
  buildPrescriptionFileName,
  checkPrescriptionFile,
} from './prescription.rules';

describe('prescription rules', () => {
  it('accepts a file that starts with the PDF signature', () => {
    expect(checkPrescriptionFile(Buffer.from('%PDF-1.7\n...'))).toBe('ok');
  });

  it('rejects a file that is not a PDF even if it was named .pdf', () => {
    expect(checkPrescriptionFile(Buffer.from('\x89PNG\r\n'))).toBe('not_pdf');
  });

  it('rejects an empty file', () => {
    expect(checkPrescriptionFile(Buffer.alloc(0))).toBe('empty');
  });

  it('accepts exactly 2 MB and rejects anything larger', () => {
    const exact = Buffer.alloc(MAX_PRESCRIPTION_BYTES);
    exact.write('%PDF-');
    expect(checkPrescriptionFile(exact)).toBe('ok');
    expect(checkPrescriptionFile(Buffer.alloc(MAX_PRESCRIPTION_BYTES + 1))).toBe('too_large');
  });

  it('builds the file name without using the uploaded name', () => {
    expect(buildPrescriptionFileName(42, '2026-12-01')).toBe('receita-consulta-42-2026-12-01.pdf');
  });
});
