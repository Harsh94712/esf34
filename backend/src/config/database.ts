// ─── Prisma Client Singleton ──────────────────────────────────────────────────
// A single PrismaClient instance is reused across the app.
// In development, ts-node-dev hot-reloads modules, which would create multiple
// connections without this singleton pattern.

import { PrismaClient } from '@prisma/client';
import { isDev } from './env';

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: isDev
      ? ['query', 'info', 'warn', 'error']
      : ['warn', 'error'],
  });

if (isDev) {
  globalForPrisma.prisma = prisma;
}
