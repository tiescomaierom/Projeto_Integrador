import type { ProductType, SizeCategory } from '@/types/api';

// Converte YYYY-MM-DD para DD/MM/YYYY sem criar Date (evita deslocamento de UTC)
export const formatDate = (isoDate: string): string => isoDate.split('-').reverse().join('/');

export const formatWeight = (weightKg: number): string =>
  `${weightKg.toLocaleString('pt-BR', { minimumFractionDigits: 1 })} kg`;

export const formatAge = (months: number): string => {
  if (months < 1) {
    return 'menos de 1 mês';
  }
  if (months < 12) {
    return months === 1 ? '1 mês' : `${months} meses`;
  }
  const years = Math.floor(months / 12);
  const rest = months % 12;
  const yearsText = years === 1 ? '1 ano' : `${years} anos`;
  return rest === 0 ? yearsText : `${yearsText} e ${rest === 1 ? '1 mês' : `${rest} meses`}`;
};

// "Hoje" em São Paulo, só para limitar os campos de data na tela.
// A API é quem valida de verdade (ClockService).
export const todayInSaoPaulo = (): string =>
  new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/Sao_Paulo',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(Date.now());

export const onlyDigits = (value: string): string => value.replace(/\D/g, '');

// Máscara enquanto digita: 000.000.000-00
export const formatCpfInput = (value: string): string => {
  const digits = onlyDigits(value).slice(0, 11);
  return digits
    .replace(/^(\d{3})(\d)/, '$1.$2')
    .replace(/^(\d{3})\.(\d{3})(\d)/, '$1.$2.$3')
    .replace(/\.(\d{3})(\d{1,2})$/, '.$1-$2');
};

// Link do WhatsApp com a mensagem pronta (envio manual pela clínica, D-016)
export const buildWhatsappLink = (phone: string, message: string): string => {
  const digits = onlyDigits(phone);
  const withCountry = digits.length <= 11 ? `55${digits}` : digits;
  return `https://wa.me/${withCountry}?text=${encodeURIComponent(message)}`;
};

export const SIZE_LABELS: Record<SizeCategory, string> = {
  small: 'Pequeno',
  medium: 'Médio',
  large: 'Grande',
  giant: 'Gigante',
};

export const PRODUCT_TYPE_LABELS: Record<ProductType, string> = {
  vaccine: 'Vacina',
  dewormer: 'Vermífugo',
  flea_tick: 'Antipulgas e carrapatos',
  medication: 'Medicamento',
};

export const SEX_LABELS = { male: 'Macho', female: 'Fêmea' } as const;
