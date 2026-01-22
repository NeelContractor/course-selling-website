import 'dotenv/config';
//@ts-ignore
import { defineConfig } from '@prisma/config';

export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: {
    path: 'prisma/migrations',
  },
  datasource: {
    db: {
      url: process.env.DATABASE_URL, // Prisma migrate reads it from here
    },
  },
});
