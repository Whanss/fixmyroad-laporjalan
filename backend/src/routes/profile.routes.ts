import { Router } from 'express'
import { body, validationResult } from 'express-validator'
import type { RowDataPacket } from 'mysql2'
import { pool } from '../db/pool.js'
import { requireAuth } from '../middleware/auth.js'
import { upload } from '../middleware/upload.js'
import { asyncHandler } from '../utils/async-handler.js'
import { env } from '../config/env.js'
import fs from 'node:fs/promises'
import path from 'node:path'

interface UserRow extends RowDataPacket {
  id: string
  full_name: string
  email: string
  phone: string | null
  avatar_url: string | null
  role: 'reporter' | 'officer' | 'admin'
  region_id: string | null
}

const router = Router()
router.use(requireAuth)

router.get(
  '/',
  asyncHandler(async (req, res) => {
    const [rows] = await pool.execute<UserRow[]>(
      `SELECT id, full_name, email, phone, avatar_url, role, region_id
       FROM profiles WHERE id = ? LIMIT 1`,
      [req.user!.id]
    )
    if (!rows[0]) {
      res.status(404).json({ success: false, message: 'User tidak ditemukan' })
      return
    }
    const user = rows[0]
    res.json({
      success: true,
      data: {
        id: user.id,
        fullName: user.full_name,
        email: user.email,
        phone: user.phone,
        avatarUrl: user.avatar_url,
        role: user.role,
        regionId: user.region_id
      }
    })
  })
)

router.patch(
  '/',
  body('fullName').optional().trim().isLength({ min: 3, max: 100 }),
  body('phone').optional().trim(),
  asyncHandler(async (req, res) => {
    const errors = validationResult(req)
    if (!errors.isEmpty()) {
      res.status(422).json({ success: false, message: 'Data tidak valid' })
      return
    }

    const updates: string[] = []
    const values: any[] = []

    if (req.body.fullName) {
      updates.push('full_name = ?')
      values.push(req.body.fullName)
    }
    if (req.body.phone !== undefined) {
      updates.push('phone = ?')
      values.push(req.body.phone || null)
    }

    if (updates.length > 0) {
      values.push(req.user!.id)
      await pool.execute(
        `UPDATE profiles SET ${updates.join(', ')} WHERE id = ?`,
        values
      )
    }

    res.json({ success: true, message: 'Profil berhasil diperbarui' })
  })
)

router.post(
  '/avatar',
  upload.single('avatar'),
  asyncHandler(async (req, res) => {
    if (!req.file) {
      res.status(422).json({ success: false, message: 'Pilih foto untuk diunggah.' })
      return
    }

    const [rows] = await pool.execute<UserRow[]>(
      'SELECT avatar_url FROM profiles WHERE id = ? LIMIT 1',
      [req.user!.id]
    )

    const url = `${env.storageBaseUrl}/${req.file.filename}`
    await pool.execute(
      'UPDATE profiles SET avatar_url = ? WHERE id = ?',
      [url, req.user!.id]
    )

    // Optional: Delete old avatar
    if (rows[0] && rows[0].avatar_url) {
      try {
        const oldFilename = rows[0].avatar_url.split('/').pop()
        if (oldFilename) {
          await fs.unlink(path.join(req.file.destination, oldFilename))
        }
      } catch (err) {
        console.error('[AVATAR CLEANUP ERROR]', err)
      }
    }

    res.json({ success: true, data: { avatarUrl: url } })
  })
)

export default router
