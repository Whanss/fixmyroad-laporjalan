import crypto from 'node:crypto'
import bcrypt from 'bcryptjs'
import { Router } from 'express'
import { body, validationResult } from 'express-validator'
import type { RowDataPacket } from 'mysql2'
import { pool } from '../db/pool.js'
import { requireAuth } from '../middleware/auth.js'
import { asyncHandler } from '../utils/async-handler.js'
import {
  createAccessToken,
  createRefreshToken,
  verifyRefreshToken,
  type TokenPayload,
} from '../utils/tokens.js'

interface UserRow extends RowDataPacket {
  id: string
  full_name: string
  email: string
  password: string
  role: 'reporter' | 'officer' | 'admin'
  region_id: string | null
  is_suspended: number
  reset_token?: string
  reset_token_expires?: string
}

const router = Router()
const cookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'strict' as const,
  maxAge: 7 * 24 * 60 * 60 * 1000,
}

function publicUser(user: UserRow) {
  return {
    id: user.id,
    fullName: user.full_name,
    email: user.email,
    role: user.role,
    regionId: user.region_id,
  }
}

function tokensFor(user: UserRow) {
  const payload: TokenPayload = {
    sub: user.id,
    role: user.role,
    regionId: user.region_id,
  }
  return {
    accessToken: createAccessToken(payload),
    refreshToken: createRefreshToken(payload),
  }
}

router.post(
  '/register',
  body('fullName').trim().isLength({ min: 3, max: 100 }),
  body('email').isEmail().normalizeEmail(),
  body('password').isLength({ min: 8 }),
  asyncHandler(async (req, res) => {
    const errors = validationResult(req)
    if (!errors.isEmpty()) {
      res.status(422).json({ success: false, message: 'Data registrasi belum valid.' })
      return
    }

    const { fullName, email, password } = req.body as {
      fullName: string
      email: string
      password: string
    }
    const hash = await bcrypt.hash(password, 12)

    try {
      await pool.execute(
        'INSERT INTO profiles (full_name, email, password) VALUES (?, ?, ?)',
        [fullName, email, hash],
      )
    } catch (error) {
      const duplicate = error instanceof Error && error.message.includes('Duplicate')
      if (duplicate) {
        res.status(409).json({ success: false, message: 'Email sudah digunakan.' })
        return
      }
      throw error
    }

    res.status(201).json({ success: true, message: 'Akun berhasil dibuat.' })
  }),
)

router.post(
  '/login',
  body('email').isEmail().normalizeEmail(),
  body('password').notEmpty(),
  asyncHandler(async (req, res) => {
    const { email, password } = req.body as { email: string; password: string }
    const [rows] = await pool.execute<UserRow[]>(
      `SELECT id, full_name, email, password, role, region_id, is_suspended
       FROM profiles WHERE email = ? LIMIT 1`,
      [email],
    )
    const user = rows[0]

    if (!user || !(await bcrypt.compare(password, user.password))) {
      res.status(401).json({ success: false, message: 'Email atau password salah.' })
      return
    }
    if (user.is_suspended) {
      res.status(403).json({ success: false, message: 'Akun sedang ditangguhkan.' })
      return
    }

    const tokens = tokensFor(user)
    res.cookie('refreshToken', tokens.refreshToken, cookieOptions)
    res.json({
      success: true,
      data: { accessToken: tokens.accessToken, user: publicUser(user) },
    })
  }),
)

router.post(
  '/refresh',
  asyncHandler(async (req, res) => {
    const refreshToken = req.cookies.refreshToken as string | undefined
    if (!refreshToken) {
      res.status(204).end()
      return
    }

    try {
      const payload = verifyRefreshToken(refreshToken)
      const [rows] = await pool.execute<UserRow[]>(
        `SELECT id, full_name, email, password, role, region_id, is_suspended
         FROM profiles WHERE id = ? LIMIT 1`,
        [payload.sub],
      )
      const user = rows[0]
      if (!user || user.is_suspended) throw new Error('User tidak tersedia')

      const tokens = tokensFor(user)
      res.cookie('refreshToken', tokens.refreshToken, cookieOptions)
      res.json({
        success: true,
        data: { accessToken: tokens.accessToken, user: publicUser(user) },
      })
    } catch {
      res.clearCookie('refreshToken')
      res.status(401).json({ success: false, message: 'Sesi sudah berakhir.' })
    }
  }),
)

import { sendPasswordResetEmail } from '../utils/mailer.js'

router.post(
  '/forgot-password',
  body('email').isEmail().normalizeEmail(),
  asyncHandler(async (req, res) => {
    const { email } = req.body as { email: string }
    const [rows] = await pool.execute<UserRow[]>(
      'SELECT id FROM profiles WHERE email = ? LIMIT 1',
      [email]
    )
    if (rows.length > 0) {
      const token = crypto.randomBytes(32).toString('hex')
      const expires = new Date(Date.now() + 3600000) // 1 hour
      await pool.execute(
        'UPDATE profiles SET reset_token = ?, reset_token_expires = ? WHERE id = ?',
        [token, expires, rows[0].id]
      )
      
      // Use our new mailer utility to actually send the email
      await sendPasswordResetEmail(email, token).catch((err) => {
        console.error('[AUTH] Failed to send email via nodemailer:', err)
      });
    }
    // Always return success to prevent email enumeration
    res.json({ success: true, message: 'Jika email terdaftar, tautan reset telah dikirim.' })
  })
)

router.post(
  '/reset-password',
  body('token').notEmpty(),
  body('password').isLength({ min: 8 }),
  asyncHandler(async (req, res) => {
    const { token, password } = req.body as { token: string, password: string }
    const [rows] = await pool.execute<UserRow[]>(
      'SELECT id FROM profiles WHERE reset_token = ? AND reset_token_expires > NOW() LIMIT 1',
      [token]
    )
    if (!rows[0]) {
      res.status(400).json({ success: false, message: 'Token reset tidak valid atau sudah kedaluwarsa.' })
      return
    }
    const hash = await bcrypt.hash(password, 12)
    await pool.execute(
      'UPDATE profiles SET password = ?, reset_token = NULL, reset_token_expires = NULL WHERE id = ?',
      [hash, rows[0].id]
    )
    res.json({ success: true, message: 'Password berhasil diubah. Silakan login.' })
  })
)

router.patch(
  '/change-password',
  requireAuth,
  body('oldPassword').notEmpty(),
  body('newPassword').isLength({ min: 8 }),
  asyncHandler(async (req, res) => {
    const { oldPassword, newPassword } = req.body
    const [rows] = await pool.execute<UserRow[]>(
      'SELECT password FROM profiles WHERE id = ? LIMIT 1',
      [req.user!.id]
    )
    if (!rows[0] || !(await bcrypt.compare(oldPassword, rows[0].password))) {
      res.status(401).json({ success: false, message: 'Password lama salah.' })
      return
    }
    const hash = await bcrypt.hash(newPassword, 12)
    await pool.execute(
      'UPDATE profiles SET password = ? WHERE id = ?',
      [hash, req.user!.id]
    )
    res.json({ success: true, message: 'Password berhasil diperbarui.' })
  })
)

router.post('/logout', (_req, res) => {
  res.clearCookie('refreshToken')
  res.json({ success: true })
})

router.get(
  '/me',
  requireAuth,
  asyncHandler(async (req, res) => {
    const [rows] = await pool.execute<UserRow[]>(
      `SELECT id, full_name, email, password, role, region_id, is_suspended
       FROM profiles WHERE id = ? LIMIT 1`,
      [req.user!.id],
    )
    if (!rows[0]) {
      res.status(404).json({ success: false, message: 'User tidak ditemukan.' })
      return
    }
    res.json({ success: true, data: publicUser(rows[0]) })
  }),
)

export default router
