import { Router } from 'express'
import { randomUUID } from 'node:crypto'
import type { ResultSetHeader, RowDataPacket } from 'mysql2'
import { pool } from '../db/pool.js'
import { requireAuth, requireRole } from '../middleware/auth.js'
import { asyncHandler } from '../utils/async-handler.js'
import { writeAudit } from '../utils/audit.js'

const router = Router()
router.use(requireAuth, requireRole('admin'))

const roles = new Set(['reporter', 'officer', 'admin'])

router.get(
  '/users',
  asyncHandler(async (req, res) => {
    const clauses: string[] = []
    const values: string[] = []

    if (typeof req.query.role === 'string' && req.query.role) {
      clauses.push('p.role = ?')
      values.push(req.query.role)
    }
    if (typeof req.query.regionId === 'string' && req.query.regionId) {
      clauses.push('p.region_id = ?')
      values.push(req.query.regionId)
    }
    if (typeof req.query.search === 'string' && req.query.search.trim()) {
      clauses.push('(p.full_name LIKE ? OR p.email LIKE ?)')
      const search = `%${req.query.search.trim()}%`
      values.push(search, search)
    }

    const where = clauses.length ? `WHERE ${clauses.join(' AND ')}` : ''
    
    const page = Math.max(1, parseInt(req.query.page as string) || 1)
    const limit = Math.max(1, Math.min(100, parseInt(req.query.limit as string) || 20))
    const offset = (page - 1) * limit

    const [[{ total }]] = await pool.execute<RowDataPacket[]>(
      `SELECT COUNT(*) as total FROM profiles p ${where}`,
      values
    )

    const [rows] = await pool.execute<RowDataPacket[]>(
      `SELECT p.id, p.full_name AS fullName, p.email, p.phone, p.role,
              p.region_id AS regionId, p.is_suspended AS isSuspended,
              p.created_at AS createdAt, r.name AS regionName
       FROM profiles p
       LEFT JOIN regions r ON r.id = p.region_id
       ${where}
       ORDER BY p.created_at DESC
       LIMIT ${limit} OFFSET ${offset}`,
      values,
    )
    
    res.json({
      success: true,
      data: rows,
      meta: {
        total: Number(total),
        page,
        limit,
        totalPages: Math.ceil(Number(total) / limit)
      }
    })
  }),
)

router.patch(
  '/users/:id',
  asyncHandler(async (req, res) => {
    const { fullName, role, regionId, isSuspended } = req.body as {
      fullName?: string
      role?: string
      regionId?: string | null
      isSuspended?: boolean
    }

    if (role && !roles.has(role)) {
      res.status(422).json({ success: false, message: 'Role tidak valid.' })
      return
    }
    if (role === 'officer' && !regionId) {
      res.status(422).json({
        success: false,
        message: 'Petugas wajib memiliki wilayah tugas.',
      })
      return
    }
    if (req.params.id === req.user!.id && isSuspended === true) {
      res.status(422).json({
        success: false,
        message: 'Admin tidak dapat menangguhkan akunnya sendiri.',
      })
      return
    }

    const [existing] = await pool.execute<RowDataPacket[]>(
      'SELECT id, full_name, role, region_id, is_suspended FROM profiles WHERE id = ? LIMIT 1',
      [req.params.id],
    )
    if (!existing[0]) {
      res.status(404).json({ success: false, message: 'User tidak ditemukan.' })
      return
    }

    const nextRole = role ?? existing[0].role
    const nextRegion =
      nextRole === 'officer' ? (regionId ?? existing[0].region_id) : null
    const nextName = fullName?.trim() || existing[0].full_name
    const nextSuspended =
      typeof isSuspended === 'boolean'
        ? Number(isSuspended)
        : Number(existing[0].is_suspended)

    await pool.execute(
      `UPDATE profiles
       SET full_name = ?, role = ?, region_id = ?, is_suspended = ?
       WHERE id = ?`,
      [nextName, nextRole, nextRegion, nextSuspended, req.params.id],
    )
    await writeAudit({
      actorId: req.user!.id,
      action: 'user.updated',
      entityType: 'profile',
      entityId: String(req.params.id),
      details: {
        fullName: nextName,
        role: nextRole,
        regionId: nextRegion,
        isSuspended: Boolean(nextSuspended),
      },
    })
    res.json({ success: true, message: 'Data user berhasil diperbarui.' })
  }),
)

router.get(
  '/regions',
  asyncHandler(async (_req, res) => {
    const [rows] = await pool.query<RowDataPacket[]>(
      `SELECT r.id, r.name, r.province, r.code, r.created_at AS createdAt,
              COUNT(DISTINCT p.id) AS officerCount,
              COUNT(DISTINCT rp.id) AS reportCount
       FROM regions r
       LEFT JOIN profiles p ON p.region_id = r.id AND p.role = 'officer'
       LEFT JOIN reports rp ON rp.region_id = r.id
       GROUP BY r.id
       ORDER BY r.name`,
    )
    res.json({ success: true, data: rows })
  }),
)

router.post(
  '/regions',
  asyncHandler(async (req, res) => {
    const { name, province, code } = req.body as {
      name?: string
      province?: string
      code?: string | null
    }
    if (!name?.trim() || !province?.trim()) {
      res.status(422).json({
        success: false,
        message: 'Nama wilayah dan provinsi wajib diisi.',
      })
      return
    }

    const regionId = randomUUID()
    await pool.execute<ResultSetHeader>(
      'INSERT INTO regions (id, name, province, code) VALUES (?, ?, ?, ?)',
      [regionId, name.trim(), province.trim(), code?.trim() || null],
    )
    await writeAudit({
      actorId: req.user!.id,
      action: 'region.created',
      entityType: 'region',
      entityId: regionId,
      details: { name: name.trim(), province: province.trim(), code: code || null },
    })
    res.status(201).json({ success: true, data: { id: regionId } })
  }),
)

router.patch(
  '/regions/:id',
  asyncHandler(async (req, res) => {
    const { name, province, code } = req.body as {
      name?: string
      province?: string
      code?: string | null
    }
    const [existing] = await pool.execute<RowDataPacket[]>(
      'SELECT id, name, province, code FROM regions WHERE id = ? LIMIT 1',
      [req.params.id],
    )
    if (!existing[0]) {
      res.status(404).json({ success: false, message: 'Wilayah tidak ditemukan.' })
      return
    }

    const next = {
      name: name?.trim() || existing[0].name,
      province: province?.trim() || existing[0].province,
      code: code === undefined ? existing[0].code : code?.trim() || null,
    }
    await pool.execute(
      'UPDATE regions SET name = ?, province = ?, code = ? WHERE id = ?',
      [next.name, next.province, next.code, req.params.id],
    )
    await writeAudit({
      actorId: req.user!.id,
      action: 'region.updated',
      entityType: 'region',
      entityId: String(req.params.id),
      details: next,
    })
    res.json({ success: true, message: 'Wilayah berhasil diperbarui.' })
  }),
)

router.delete(
  '/regions/:id',
  asyncHandler(async (req, res) => {
    const [usage] = await pool.execute<RowDataPacket[]>(
      `SELECT
         (SELECT COUNT(*) FROM profiles WHERE region_id = ?) AS users,
         (SELECT COUNT(*) FROM reports WHERE region_id = ?) AS reports`,
      [req.params.id, req.params.id],
    )
    if (Number(usage[0].users) > 0 || Number(usage[0].reports) > 0) {
      res.status(409).json({
        success: false,
        message: 'Wilayah masih digunakan oleh user atau laporan.',
      })
      return
    }

    const [result] = await pool.execute<ResultSetHeader>(
      'DELETE FROM regions WHERE id = ?',
      [req.params.id],
    )
    if (result.affectedRows === 0) {
      res.status(404).json({ success: false, message: 'Wilayah tidak ditemukan.' })
      return
    }
    await writeAudit({
      actorId: req.user!.id,
      action: 'region.deleted',
      entityType: 'region',
      entityId: String(req.params.id),
    })
    res.json({ success: true, message: 'Wilayah berhasil dihapus.' })
  }),
)

router.get(
  '/audit-logs',
  asyncHandler(async (req, res) => {
    const page = Math.max(1, parseInt(req.query.page as string) || 1)
    const limit = Math.max(1, Math.min(200, parseInt(req.query.limit as string) || 50))
    const offset = (page - 1) * limit

    const [[{ total }]] = await pool.execute<RowDataPacket[]>(
      `SELECT COUNT(*) as total FROM audit_logs`
    )

    const [rows] = await pool.execute<RowDataPacket[]>(
      `SELECT a.id, a.action, a.entity_type AS entityType,
              a.entity_id AS entityId, a.details,
              a.created_at AS createdAt,
              p.full_name AS actorName
       FROM audit_logs a
       LEFT JOIN profiles p ON p.id = a.actor_id
       ORDER BY a.created_at DESC
       LIMIT ${limit} OFFSET ${offset}`
    )
    
    res.json({
      success: true,
      data: rows,
      meta: {
        total: Number(total),
        page,
        limit,
        totalPages: Math.ceil(Number(total) / limit)
      }
    })
  }),
)

export default router
