// Regras do anexo de receita (D-015): só PDF, até 2 MB. O conteúdo nunca é lido.

export const MAX_PRESCRIPTION_BYTES = 2 * 1024 * 1024;

const PDF_SIGNATURE = '%PDF-';

export type PrescriptionCheck = 'ok' | 'empty' | 'too_large' | 'not_pdf';

// Confere o tipo pelos primeiros bytes ("%PDF-"), sem confiar no nome nem no mimetype enviado
export const checkPrescriptionFile = (content: Buffer): PrescriptionCheck => {
  if (content.length === 0) {
    return 'empty';
  }
  if (content.length > MAX_PRESCRIPTION_BYTES) {
    return 'too_large';
  }
  return content.subarray(0, PDF_SIGNATURE.length).toString('latin1') === PDF_SIGNATURE
    ? 'ok'
    : 'not_pdf';
};

// Nome gerado pelo sistema: o nome do arquivo enviado é descartado
export const buildPrescriptionFileName = (visitId: number, visitedOn: string): string =>
  `receita-consulta-${visitId}-${visitedOn}.pdf`;
