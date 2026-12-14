// Assinatura ou carimbo do veterinário (D-014): só PNG, até 512 KB. Conferido pelos bytes.

export const MAX_SIGNATURE_BYTES = 512 * 1024;

const PNG_SIGNATURE = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

export type SignatureCheck = 'ok' | 'empty' | 'too_large' | 'not_png';

export const checkSignatureFile = (content: Buffer): SignatureCheck => {
  if (content.length === 0) {
    return 'empty';
  }
  if (content.length > MAX_SIGNATURE_BYTES) {
    return 'too_large';
  }
  return content.subarray(0, PNG_SIGNATURE.length).equals(PNG_SIGNATURE) ? 'ok' : 'not_png';
};

// Nome guardado no banco: gerado pelo sistema (UUID). Nunca o nome enviado.
export const isSafeSignatureName = (name: string): boolean =>
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.png$/.test(name);
