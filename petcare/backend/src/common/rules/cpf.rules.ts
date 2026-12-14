// Regras de CPF: funções puras, sem acesso ao banco.

// Mantém só os dígitos ("123.456.789-09" -> "12345678909")
export const normalizeCpf = (value: string): string => value.replace(/\D/g, '');

const checkDigit = (digits: string, length: number): number => {
  const sum = digits
    .slice(0, length)
    .split('')
    .reduce((total, digit, index) => total + Number(digit) * (length + 1 - index), 0);
  const rest = (sum * 10) % 11;
  return rest === 10 ? 0 : rest;
};

// Confere os dois dígitos verificadores
export const isValidCpf = (value: string): boolean => {
  const digits = normalizeCpf(value);
  if (digits.length !== 11 || /^(\d)\1{10}$/.test(digits)) {
    return false;
  }
  return (
    checkDigit(digits, 9) === Number(digits[9]) && checkDigit(digits, 10) === Number(digits[10])
  );
};

// O CPF nunca sai completo da API: "***.456.789-**"
export const maskCpf = (value: string | null): string | null => {
  if (!value) {
    return null;
  }
  const digits = normalizeCpf(value);
  return `***.${digits.slice(3, 6)}.${digits.slice(6, 9)}-**`;
};
