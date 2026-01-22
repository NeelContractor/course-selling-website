import { PrismaClient } from '@prisma/client';
import 'dotenv/config';

if (!process.env.DATABASE_URL) {
  throw new Error('DATABASE_URL is not set');
}

// Singleton for Bun hot reload
let prisma: PrismaClient;
if (!(global as any).prisma) {
  (global as any).prisma = new PrismaClient({ log: ['query', 'warn', 'error'] });
}
prisma = (global as any).prisma;

export default prisma;
