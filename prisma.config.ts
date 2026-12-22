import { defineConfig } from 'prisma/config'

try {
  process.loadEnvFile()
} catch {
  // No .env file: the variables come from the environment.
}

export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: { path: 'prisma/migrations', seed: 'node prisma/seed.ts' },
  // Migrations use the direct URL. The placeholder lets `prisma generate` run without a database.
  datasource: { url: process.env.DIRECT_URL || process.env.DATABASE_URL || 'postgresql://localhost:5432/unset' },
})
