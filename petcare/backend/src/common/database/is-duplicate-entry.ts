// MariaDB/MySQL respondem ER_DUP_ENTRY quando um índice UNIQUE é violado
export const isDuplicateEntry = (error: unknown): boolean =>
  typeof error === 'object' &&
  error !== null &&
  'driverError' in error &&
  (error as { driverError?: { code?: string } }).driverError?.code === 'ER_DUP_ENTRY';
