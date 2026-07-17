import { z } from 'zod';

const envSchema = z
  .object({
    NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
    PORT: z.coerce.number().int().positive().default(3000),
    LOG_LEVEL: z.enum(['fatal', 'error', 'warn', 'info', 'debug', 'trace']).default('info'),
    JWT_SECRET: z.string().min(1, 'JWT_SECRET is required'),
    DATABASE_PROVIDER: z.enum(['postgres', 'mongodb', 'none']).default('none'),
    DATABASE_URL: z.string().optional(),
    MONGODB_URI: z.string().optional(),
  })
  .superRefine((data, ctx) => {
    if (data.DATABASE_PROVIDER === 'postgres' && !data.DATABASE_URL) {
      ctx.addIssue({
        code: 'custom',
        message: 'DATABASE_URL is required when DATABASE_PROVIDER=postgres',
        path: ['DATABASE_URL'],
      });
    }
    if (data.DATABASE_PROVIDER === 'mongodb' && !data.MONGODB_URI) {
      ctx.addIssue({
        code: 'custom',
        message: 'MONGODB_URI is required when DATABASE_PROVIDER=mongodb',
        path: ['MONGODB_URI'],
      });
    }
  });

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  console.error('Invalid environment variables:', parsed.error.flatten().fieldErrors);
  process.exit(1);
}

export const env = parsed.data;
