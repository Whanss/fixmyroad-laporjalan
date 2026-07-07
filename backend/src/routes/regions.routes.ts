import { Router } from 'express'
import type { RowDataPacket } from 'mysql2'
import { pool } from '../db/pool.js'
import { asyncHandler } from '../utils/async-handler.js'

const router = Router()

router.get(
  '/',
  asyncHandler(async (_req, res) => {
    const [rows] = await pool.query<RowDataPacket[]>(
      'SELECT id, name, province, code FROM regions ORDER BY name',
    )
    res.json({ success: true, data: rows })
  }),
)

export default router

