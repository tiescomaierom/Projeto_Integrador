// Converts YYYY-MM-DD to DD/MM/YYYY without creating a Date (avoids UTC shifts)
export const formatDate = (isoDate: string): string => isoDate.split('-').reverse().join('/');

export const formatWeight = (weightKg: number): string =>
  `${weightKg.toLocaleString('pt-BR', { minimumFractionDigits: 1 })} kg`;
