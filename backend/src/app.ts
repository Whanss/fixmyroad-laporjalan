import path from 'node:path'
import { fileURLToPath } from 'node:url'
import cookieParser from 'cookie-parser'
import cors from 'cors'
import express from 'express'
import rateLimit from 'express-rate-limit'
import helmet from 'helmet'
import { env } from './config/env.js'
import { errorHandler } from './middleware/error-handler.js'
import authRoutes from './routes/auth.routes.js'
import adminRoutes from './routes/admin.routes.js'
import analyticsRoutes from './routes/analytics.routes.js'
import notificationRoutes from './routes/notifications.routes.js'
import regionRoutes from './routes/regions.routes.js'
import reportRoutes from './routes/reports.routes.js'
import profileRoutes from './routes/profile.routes.js'

const currentDir = path.dirname(fileURLToPath(import.meta.url))
const storageDir = path.resolve(currentDir, '../storage/report-photos')
export const app = express()

function isAllowedOrigin(origin: string): boolean {
  if (env.corsOrigins.includes(origin)) return true

  if (env.nodeEnv === 'development') {
    try {
      const url = new URL(origin)
      return (
        url.protocol === 'http:' &&
        ['localhost', '127.0.0.1', '::1'].includes(url.hostname)
      )
    } catch {
      return false
    }
  }

  return false
}

import morgan from 'morgan'
import compression from 'compression'

app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }))
app.use(cors({
  origin(origin, callback) {
    // Requests without Origin include server-to-server calls and local CLI checks.
    callback(null, !origin || isAllowedOrigin(origin))
  },
  credentials: true,
}))
app.use(compression())
app.use(morgan(env.nodeEnv === 'production' ? 'combined' : 'dev'))
app.use(express.json({ limit: '1mb' }))
app.use(cookieParser())
app.use(rateLimit({ windowMs: 60_000, limit: 100 }))
app.use('/storage/report-photos', express.static(storageDir))

app.get('/api/health', (_req, res) => {
  res.json({ success: true, data: { status: 'ok' } })
})
app.use('/api/auth', authRoutes)
app.use('/api/admin', adminRoutes)
app.use('/api/analytics', analyticsRoutes)
app.use('/api/regions', regionRoutes)
app.use('/api/reports', reportRoutes)
app.use('/api/notifications', notificationRoutes)
app.use('/api/profile', profileRoutes)

app.use(errorHandler)
