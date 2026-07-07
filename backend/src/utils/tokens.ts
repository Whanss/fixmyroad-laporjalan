import jwt from 'jsonwebtoken'
import { env } from '../config/env.js'

export interface TokenPayload {
  sub: string
  role: 'reporter' | 'officer' | 'admin'
  regionId: string | null
}

export function createAccessToken(payload: TokenPayload): string {
  return jwt.sign(payload, env.jwtSecret, { expiresIn: '15m' })
}

export function createRefreshToken(payload: TokenPayload): string {
  return jwt.sign(payload, env.jwtRefreshSecret, { expiresIn: '7d' })
}

export function verifyAccessToken(token: string): TokenPayload {
  return jwt.verify(token, env.jwtSecret) as TokenPayload
}

export function verifyRefreshToken(token: string): TokenPayload {
  return jwt.verify(token, env.jwtRefreshSecret) as TokenPayload
}

