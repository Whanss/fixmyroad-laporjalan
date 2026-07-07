import type { NextFunction, Request, Response } from 'express'
import { verifyAccessToken } from '../utils/tokens.js'

export function requireAuth(req: Request, res: Response, next: NextFunction): void {
  const token = req.headers.authorization?.replace(/^Bearer\s+/i, '')
  if (!token) {
    res.status(401).json({ success: false, message: 'Silakan login terlebih dahulu.' })
    return
  }

  try {
    const payload = verifyAccessToken(token)
    req.user = {
      id: payload.sub,
      role: payload.role,
      regionId: payload.regionId,
    }
    next()
  } catch {
    res.status(401).json({ success: false, message: 'Sesi sudah berakhir.' })
  }
}

export function optionalAuth(req: Request, _res: Response, next: NextFunction): void {
  const token = req.headers.authorization?.replace(/^Bearer\s+/i, '')
  if (!token) {
    next()
    return
  }

  try {
    const payload = verifyAccessToken(token)
    req.user = {
      id: payload.sub,
      role: payload.role,
      regionId: payload.regionId,
    }
  } catch {
    // Data publik tetap dapat dibaca ketika token opsional tidak valid.
  }
  next()
}

export function requireRole(...roles: Array<'reporter' | 'officer' | 'admin'>) {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.user || !roles.includes(req.user.role)) {
      res.status(403).json({ success: false, message: 'Anda tidak memiliki akses.' })
      return
    }
    next()
  }
}
