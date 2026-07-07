import { Router } from 'express'
import type { RowDataPacket } from 'mysql2'
import { pool } from '../db/pool.js'
import { requireAuth } from '../middleware/auth.js'
import { asyncHandler } from '../utils/async-handler.js'

const router = Router()
router.use(requireAuth)

router.get(
  '/',
  asyncHandler(async (req, res) => {
    const page = Math.max(1, parseInt(req.query.page as string) || 1)
    const limit = Math.max(1, Math.min(100, parseInt(req.query.limit as string) || 30))
    const offset = (page - 1) * limit

    const [[{ total }]] = await pool.execute<RowDataPacket[]>(
      `SELECT COUNT(*) as total FROM notifications WHERE user_id = ?`,
      [req.user!.id]
    )
    
    const [[{ unread }]] = await pool.execute<RowDataPacket[]>(
      `SELECT COUNT(*) as unread FROM notifications WHERE user_id = ? AND is_read = 0`,
      [req.user!.id]
    )

    const [rows] = await pool.execute<RowDataPacket[]>(
      `SELECT id, type, title, message, report_id AS reportId,
              is_read AS isRead, created_at AS createdAt
       FROM notifications WHERE user_id = ?
       ORDER BY created_at DESC LIMIT ${limit} OFFSET ${offset}`,
      [req.user!.id],
    )
    
    res.json({
      success: true,
      data: rows,
      meta: {
        total: Number(total),
        unread: Number(unread),
        page,
        limit,
        totalPages: Math.ceil(Number(total) / limit)
      }
    })
  }),
)

router.patch(
  '/read-all',
  asyncHandler(async (req, res) => {
    await pool.execute(
      'UPDATE notifications SET is_read = 1 WHERE user_id = ? AND is_read = 0',
      [req.user!.id],
    )
    res.json({ success: true, message: 'Semua notifikasi telah dibaca' })
  }),
)

router.patch(
  '/:id/read',
  asyncHandler(async (req, res) => {
    await pool.execute(
      'UPDATE notifications SET is_read = 1 WHERE id = ? AND user_id = ?',
      [req.params.id, req.user!.id],
    )
    res.json({ success: true })
  }),
)

export default router
