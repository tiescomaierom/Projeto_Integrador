import { checkSignatureFile, isSafeSignatureName, MAX_SIGNATURE_BYTES } from './signature.rules';

const png = (size = 20): Buffer => {
  const buffer = Buffer.alloc(size);
  Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]).copy(buffer);
  return buffer;
};

describe('signature rules', () => {
  it('accepts a PNG by its bytes', () => {
    expect(checkSignatureFile(png())).toBe('ok');
  });

  it('rejects other formats, empty and oversized files', () => {
    expect(checkSignatureFile(Buffer.from('%PDF-1.7'))).toBe('not_png');
    expect(checkSignatureFile(Buffer.alloc(0))).toBe('empty');
    expect(checkSignatureFile(png(MAX_SIGNATURE_BYTES + 1))).toBe('too_large');
  });

  it('only trusts generated names (blocks path traversal)', () => {
    expect(isSafeSignatureName('3f2b8c1e-0d4a-4f6b-9a1c-2e7d5b8a6c10.png')).toBe(true);
    expect(isSafeSignatureName('../../etc/passwd')).toBe(false);
    expect(isSafeSignatureName('assinatura.png')).toBe(false);
  });
});
