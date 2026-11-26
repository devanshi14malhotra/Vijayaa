import type { Prisma } from '@prisma/client';

/** Read a JSON column that stores a string array (MySQL has no native array type). */
export function arr(v: Prisma.JsonValue | null | undefined): string[] {
  return Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string') : [];
}
