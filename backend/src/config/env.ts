import 'dotenv/config'

function required(name: string, fallback?: string): string {
  const value = process.env[name] ?? fallback
  if (!value) throw new Error(`Environment variable ${name} is required`)
  return value
}

export const env = {
  nodeEnv: process.env.NODE_ENV ?? 'development',
  port: Number(process.env.PORT ?? 3001),
  dbHost: required('DB_HOST', 'localhost'),
  dbPort: Number(process.env.DB_PORT ?? 3306),
  dbName: required('DB_NAME', 'fixmyroad'),
  dbUser: required('DB_USER', 'root'),
  dbPass: process.env.DB_PASS ?? '',
  jwtSecret: required('JWT_SECRET', 'development-access-secret-change-me'),
  jwtRefreshSecret: required('JWT_REFRESH_SECRET', 'development-refresh-secret-change-me'),
  corsOrigins: required('CORS_ORIGIN', 'http://localhost:5173')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean),
  storageBaseUrl: required(
    'STORAGE_BASE_URL',
    'http://localhost:3001/storage/report-photos',
  ),
}
