import { Router } from 'express'
import { body, validationResult } from 'express-validator'
import type { ResultSetHeader, RowDataPacket } from 'mysql2'
import { pool } from '../db/pool.js'
import { optionalAuth, requireAuth, requireRole } from '../middleware/auth.js'
import { upload } from '../middleware/upload.js'
import { asyncHandler } from '../utils/async-handler.js'
import { canTransition, type ReportStatus } from '../utils/fsm.js'
import { env } from '../config/env.js'
import { writeAudit } from '../utils/audit.js'

interface ReportRow extends RowDataPacket {
  id: string
  reporter_id: string
  region_id: string | null
  status: ReportStatus
  title: string
  description: string | null
  category: string
  severity: string
  lat: number
  lng: number
  address: string | null
}

const router = Router()
const categories = new Set([
  'jalan_rusak',
  'rambu',
  'lampu_jalan',
  'marka_jalan',
  'drainase',
  'trotoar',
  'jembatan',
  'lainnya',
])
const severities = new Set(['ringan', 'sedang', 'berat'])

router.get(
  '/',
  asyncHandler(async (req, res) => {
    const clauses: string[] = []
    const values: Array<string | number> = []
    const filters = ['status', 'category', 'severity', 'region_id'] as const

    for (const filter of filters) {
      if (typeof req.query[filter] === 'string' && req.query[filter]) {
        clauses.push(`r.${filter} = ?`)
        values.push(req.query[filter] as string)
      }
    }

    if (req.query.mine === 'true') {
      const token = req.headers.authorization?.replace(/^Bearer\s+/i, '')
      if (!token) {
        res.status(401).json({ success: false, message: 'Silakan login.' })
        return
      }
      requireAuth(req, res, () => undefined)
      if (!req.user) return
      clauses.push('r.reporter_id = ?')
      values.push(req.user.id)
    }

    const where = clauses.length ? `WHERE ${clauses.join(' AND ')}` : ''
    
    // Pagination parameters
    const page = Math.max(1, parseInt(req.query.page as string) || 1)
    const limit = Math.max(1, Math.min(100, parseInt(req.query.limit as string) || 20))
    const offset = (page - 1) * limit

    const [[{ total }]] = await pool.execute<RowDataPacket[]>(
      `SELECT COUNT(*) as total FROM reports r ${where}`,
      values
    )

    const [rows] = await pool.execute<RowDataPacket[]>(
      `SELECT r.id, r.title, r.description, r.category, r.severity, r.status,
              r.lat, r.lng, r.address, r.upvote_count AS upvoteCount,
              r.created_at AS createdAt, rg.name AS regionName,
              (SELECT url FROM report_photos p
               WHERE p.report_id = r.id AND p.is_cover = 1 LIMIT 1) AS coverUrl
       FROM reports r
       LEFT JOIN regions rg ON rg.id = r.region_id
       ${where}
       ORDER BY r.created_at DESC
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

router.get(
  '/:id',
  optionalAuth,
  asyncHandler(async (req, res) => {
    const [rows] = await pool.execute<RowDataPacket[]>(
      `SELECT r.id, r.title, r.description, r.category, r.severity, r.status,
              r.lat, r.lng, r.address, r.upvote_count AS upvoteCount,
              r.reject_reason AS rejectReason, r.created_at AS createdAt,
              r.reporter_id, r.region_id, r.officer_notes,
              rg.name AS regionName
       FROM reports r
       LEFT JOIN regions rg ON rg.id = r.region_id
       WHERE r.id = ? LIMIT 1`,
      [req.params.id],
    )
    if (!rows[0]) {
      res.status(404).json({ success: false, message: 'Laporan tidak ditemukan.' })
      return
    }

    const [photos] = await pool.execute<RowDataPacket[]>(
      'SELECT id, url, type, is_cover AS isCover FROM report_photos WHERE report_id = ? ORDER BY created_at',
      [req.params.id],
    )
    const [history] = await pool.execute<RowDataPacket[]>(
      `SELECT old_status AS oldStatus, new_status AS newStatus, note,
              created_at AS createdAt
       FROM report_status_history WHERE report_id = ? ORDER BY created_at`,
      [req.params.id],
    )
    const row = rows[0]
    const canReadInternal =
      req.user?.role === 'admin' ||
      (req.user?.role === 'officer' && req.user.regionId === row.region_id)
      
    let isUpvoted = false
    if (req.user) {
      const [upvoteRows] = await pool.execute<RowDataPacket[]>(
        'SELECT report_id FROM report_upvotes WHERE report_id = ? AND user_id = ? LIMIT 1',
        [req.params.id, req.user.id]
      )
      if (upvoteRows.length > 0) isUpvoted = true
    }

    const data: Record<string, unknown> = {
      id: row.id,
      reporterId: row.reporter_id,
      regionId: row.region_id,
      title: row.title,
      description: row.description,
      category: row.category,
      severity: row.severity,
      status: row.status,
      lat: row.lat,
      lng: row.lng,
      address: row.address,
      upvoteCount: row.upvoteCount,
      isUpvoted,
      rejectReason: row.rejectReason,
      createdAt: row.createdAt,
      regionName: row.regionName,
      photos,
      history,
    }
    if (canReadInternal) data.officerNotes = row.officer_notes
    res.json({ success: true, data })
  }),
)

router.post(
  '/',
  requireAuth,
  requireRole('reporter', 'admin'),
  upload.array('photos', 3),
  asyncHandler(async (req, res) => {
    const files = (req.files as Express.Multer.File[]) ?? []
    const { title, description, category, severity, lat, lng, address, regionId } =
      req.body as Record<string, string>

    if (!title || !category || !severity || !lat || !lng || !regionId || files.length === 0) {
      res.status(422).json({
        success: false,
        message: 'Judul, kategori, tingkat kerusakan, lokasi, wilayah, dan foto wajib diisi.',
      })
      return
    }

    const connection = await pool.getConnection()
    try {
      await connection.beginTransaction()
      const [result] = await connection.execute<ResultSetHeader>(
        `INSERT INTO reports
          (reporter_id, title, description, category, severity, lat, lng, address, region_id)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          req.user!.id,
          title.trim(),
          description?.trim() || null,
          category,
          severity,
          Number(lat),
          Number(lng),
          address?.trim() || null,
          regionId,
        ],
      )

      const reportId = String(result.insertId)
      for (const [index, file] of files.entries()) {
        const url = `${env.storageBaseUrl}/${file.filename}`
        await connection.execute(
          `INSERT INTO report_photos
            (report_id, storage_path, url, is_cover, type, uploaded_by)
           VALUES (?, ?, ?, ?, 'before', ?)`,
          [reportId, file.filename, url, index === 0 ? 1 : 0, req.user!.id],
        )
      }
      await connection.execute(
        `INSERT INTO report_status_history
          (report_id, old_status, new_status, changed_by, note)
         VALUES (?, NULL, 'menunggu', ?, 'Laporan dibuat oleh warga')`,
        [reportId, req.user!.id],
      )
      await connection.execute(
        `INSERT INTO notifications
          (user_id, type, title, message, report_id)
         SELECT id, 'new_report_in_region', 'Laporan baru di wilayah Anda',
                ?, ?
         FROM profiles
         WHERE role = 'officer' AND region_id = ? AND is_suspended = 0`,
        [`${title.trim()} membutuhkan peninjauan.`, reportId, regionId],
      )
      await connection.commit()
      res.status(201).json({ success: true, data: { id: reportId } })
    } catch (error) {
      try { await connection.rollback() } catch (e) { console.error('[ROLLBACK ERROR]', e) }
      throw error
    } finally {
      connection.release()
    }
  }),
)

router.patch(
  '/:id',
  requireAuth,
  requireRole('reporter', 'admin'),
  asyncHandler(async (req, res) => {
    const [rows] = await pool.execute<ReportRow[]>(
      `SELECT id, reporter_id, region_id, status, title, description, category,
              severity, lat, lng, address
       FROM reports WHERE id = ? LIMIT 1`,
      [req.params.id],
    )
    const report = rows[0]
    if (!report) {
      res.status(404).json({ success: false, message: 'Laporan tidak ditemukan.' })
      return
    }
    if (req.user!.role !== 'admin' && report.reporter_id !== req.user!.id) {
      res.status(403).json({ success: false, message: 'Ini bukan laporan Anda.' })
      return
    }
    if (req.user!.role !== 'admin' && report.status !== 'menunggu') {
      res.status(422).json({
        success: false,
        message: 'Laporan hanya dapat diubah saat masih menunggu.',
      })
      return
    }

    const input = req.body as Partial<{
      title: string
      description: string
      category: string
      severity: string
      lat: number
      lng: number
      address: string
      regionId: string
    }>
    if (input.category && !categories.has(input.category)) {
      res.status(422).json({ success: false, message: 'Kategori tidak valid.' })
      return
    }
    if (input.severity && !severities.has(input.severity)) {
      res.status(422).json({ success: false, message: 'Severity tidak valid.' })
      return
    }
    if (input.title !== undefined && input.title.trim().length < 5) {
      res.status(422).json({ success: false, message: 'Judul minimal 5 karakter.' })
      return
    }

    await pool.execute(
      `UPDATE reports
       SET title = ?, description = ?, category = ?, severity = ?,
           lat = ?, lng = ?, address = ?, region_id = ?
       WHERE id = ?`,
      [
        input.title?.trim() ?? report.title,
        input.description?.trim() ?? report.description,
        input.category ?? report.category,
        input.severity ?? report.severity,
        input.lat ?? report.lat,
        input.lng ?? report.lng,
        input.address?.trim() ?? report.address,
        input.regionId ?? report.region_id,
        report.id,
      ],
    )
    await writeAudit({
      actorId: req.user!.id,
      action: 'report.updated',
      entityType: 'report',
      entityId: report.id,
    })
    res.json({ success: true, message: 'Laporan berhasil diperbarui.' })
  }),
)

router.delete(
  '/:id',
  requireAuth,
  requireRole('reporter', 'admin'),
  asyncHandler(async (req, res) => {
    const [rows] = await pool.execute<ReportRow[]>(
      `SELECT id, reporter_id, region_id, status, title, description, category,
              severity, lat, lng, address
       FROM reports WHERE id = ? LIMIT 1`,
      [req.params.id],
    )
    const report = rows[0]
    if (!report) {
      res.status(404).json({ success: false, message: 'Laporan tidak ditemukan.' })
      return
    }
    if (req.user!.role !== 'admin' && report.reporter_id !== req.user!.id) {
      res.status(403).json({ success: false, message: 'Ini bukan laporan Anda.' })
      return
    }
    if (req.user!.role !== 'admin' && report.status !== 'menunggu') {
      res.status(422).json({
        success: false,
        message: 'Laporan hanya dapat dihapus saat masih menunggu.',
      })
      return
    }

    await writeAudit({
      actorId: req.user!.id,
      action: 'report.deleted',
      entityType: 'report',
      entityId: report.id,
      details: { title: report.title },
    })
    await pool.execute('DELETE FROM reports WHERE id = ?', [report.id])
    res.json({ success: true, message: 'Laporan berhasil dihapus.' })
  }),
)

router.post(
  '/:id/upvote',
  requireAuth,
  requireRole('reporter'),
  asyncHandler(async (req, res) => {
    const [rows] = await pool.execute<ReportRow[]>(
      `SELECT id, reporter_id, region_id, status, title, description, category,
              severity, lat, lng, address
       FROM reports WHERE id = ? LIMIT 1`,
      [req.params.id],
    )
    const report = rows[0]
    if (!report) {
      res.status(404).json({ success: false, message: 'Laporan tidak ditemukan.' })
      return
    }
    if (report.reporter_id === req.user!.id) {
      res.status(422).json({
        success: false,
        message: 'Anda tidak dapat memberi upvote pada laporan sendiri.',
      })
      return
    }

    const connection = await pool.getConnection()
    try {
      await connection.beginTransaction()
      const [result] = await connection.execute<ResultSetHeader>(
        'INSERT IGNORE INTO report_upvotes (report_id, user_id) VALUES (?, ?)',
        [report.id, req.user!.id],
      )
      if (result.affectedRows > 0) {
        await connection.execute(
          'UPDATE reports SET upvote_count = upvote_count + 1 WHERE id = ?',
          [report.id],
        )
      }
      await connection.commit()
      res.status(result.affectedRows > 0 ? 201 : 200).json({
        success: true,
        message: result.affectedRows > 0 ? 'Upvote ditambahkan.' : 'Laporan sudah Anda upvote.',
      })
    } catch (error) {
      try { await connection.rollback() } catch (e) { console.error('[ROLLBACK ERROR]', e) }
      throw error
    } finally {
      connection.release()
    }
  }),
)

router.delete(
  '/:id/upvote',
  requireAuth,
  requireRole('reporter'),
  asyncHandler(async (req, res) => {
    const connection = await pool.getConnection()
    try {
      await connection.beginTransaction()
      const [result] = await connection.execute<ResultSetHeader>(
        'DELETE FROM report_upvotes WHERE report_id = ? AND user_id = ?',
        [req.params.id, req.user!.id],
      )
      if (result.affectedRows > 0) {
        await connection.execute(
          'UPDATE reports SET upvote_count = GREATEST(upvote_count - 1, 0) WHERE id = ?',
          [req.params.id],
        )
      }
      await connection.commit()
      res.json({ success: true, message: 'Upvote dibatalkan.' })
    } catch (error) {
      try { await connection.rollback() } catch (e) { console.error('[ROLLBACK ERROR]', e) }
      throw error
    } finally {
      connection.release()
    }
  }),
)

router.patch(
  '/:id/officer-notes',
  requireAuth,
  requireRole('officer', 'admin'),
  asyncHandler(async (req, res) => {
    const note = typeof req.body.note === 'string' ? req.body.note.trim() : ''
    const [rows] = await pool.execute<ReportRow[]>(
      `SELECT id, reporter_id, region_id, status, title, description, category,
              severity, lat, lng, address
       FROM reports WHERE id = ? LIMIT 1`,
      [req.params.id],
    )
    const report = rows[0]
    if (!report) {
      res.status(404).json({ success: false, message: 'Laporan tidak ditemukan.' })
      return
    }
    if (req.user!.role === 'officer' && report.region_id !== req.user!.regionId) {
      res.status(403).json({ success: false, message: 'Laporan berada di luar wilayah Anda.' })
      return
    }

    await pool.execute('UPDATE reports SET officer_notes = ? WHERE id = ?', [
      note || null,
      report.id,
    ])
    await writeAudit({
      actorId: req.user!.id,
      action: 'report.officer_notes.updated',
      entityType: 'report',
      entityId: report.id,
    })
    res.json({ success: true, message: 'Catatan petugas berhasil disimpan.' })
  }),
)

router.post(
  '/:id/photos',
  requireAuth,
  requireRole('officer', 'admin'),
  upload.single('photo'),
  asyncHandler(async (req, res) => {
    if (!req.file) {
      res.status(422).json({ success: false, message: 'Foto bukti wajib diunggah.' })
      return
    }
    const [rows] = await pool.execute<ReportRow[]>(
      'SELECT id, reporter_id, region_id, status FROM reports WHERE id = ? LIMIT 1',
      [req.params.id],
    )
    const report = rows[0]
    if (!report) {
      res.status(404).json({ success: false, message: 'Laporan tidak ditemukan.' })
      return
    }
    if (req.user!.role === 'officer' && report.region_id !== req.user!.regionId) {
      res.status(403).json({ success: false, message: 'Laporan berada di luar wilayah Anda.' })
      return
    }

    const url = `${env.storageBaseUrl}/${req.file.filename}`
    await pool.execute(
      `INSERT INTO report_photos
        (report_id, storage_path, url, is_cover, type, uploaded_by)
       VALUES (?, ?, ?, 0, 'after', ?)`,
      [report.id, req.file.filename, url, req.user!.id],
    )
    res.status(201).json({ success: true, data: { url } })
  }),
)

router.patch(
  '/:id/status',
  requireAuth,
  requireRole('officer', 'admin'),
  asyncHandler(async (req, res) => {
    const { status, note, rejectReason } = req.body as {
      status: ReportStatus
      note?: string
      rejectReason?: string
    }
    const [rows] = await pool.execute<ReportRow[]>(
      'SELECT id, reporter_id, region_id, status FROM reports WHERE id = ? LIMIT 1',
      [req.params.id],
    )
    const report = rows[0]
    if (!report) {
      res.status(404).json({ success: false, message: 'Laporan tidak ditemukan.' })
      return
    }
    if (req.user!.role === 'officer' && report.region_id !== req.user!.regionId) {
      res.status(403).json({ success: false, message: 'Laporan berada di luar wilayah Anda.' })
      return
    }
    const actorRole = req.user!.role === 'admin' ? 'admin' : 'officer'
    if (!canTransition(report.status, status, actorRole)) {
      res.status(422).json({ success: false, message: 'Perubahan status tidak diizinkan.' })
      return
    }
    if (status === 'ditolak' && !rejectReason?.trim()) {
      res.status(422).json({ success: false, message: 'Alasan penolakan wajib diisi.' })
      return
    }
    if (status === 'selesai') {
      const [photos] = await pool.execute<RowDataPacket[]>(
        "SELECT id FROM report_photos WHERE report_id = ? AND type = 'after' LIMIT 1",
        [report.id],
      )
      if (!photos[0]) {
        res.status(422).json({
          success: false,
          message: 'Unggah foto hasil perbaikan sebelum menyelesaikan laporan.',
        })
        return
      }
    }

    const connection = await pool.getConnection()
    try {
      await connection.beginTransaction()
      const rejection = status === 'ditolak' ? (rejectReason?.trim() ?? null) : null
      const historyNote = note?.trim() || rejection || null
      await connection.execute(
        'UPDATE reports SET status = ?, reject_reason = ? WHERE id = ?',
        [status, rejection, report.id],
      )
      await connection.execute(
        `INSERT INTO report_status_history
          (report_id, old_status, new_status, changed_by, note)
         VALUES (?, ?, ?, ?, ?)`,
        [report.id, report.status, status, req.user!.id, historyNote],
      )
      await connection.execute(
        `INSERT INTO notifications (user_id, type, title, message, report_id)
         VALUES (?, 'status_changed', 'Status laporan berubah', ?, ?)`,
        [report.reporter_id, `Laporan Anda sekarang berstatus ${status}.`, report.id],
      )
      await connection.commit()
      res.json({ success: true })
    } catch (error) {
      console.error('[STATUS UPDATE ERROR]', error)
      try { await connection.rollback() } catch (e) { console.error('[ROLLBACK ERROR]', e) }
      throw error
    } finally {
      connection.release()
    }
  }),
)

router.delete(
  '/:id/photos/:photoId',
  requireAuth,
  requireRole('reporter', 'admin'),
  asyncHandler(async (req, res) => {
    const [rows] = await pool.execute<ReportRow[]>(
      'SELECT id, reporter_id, status FROM reports WHERE id = ? LIMIT 1',
      [req.params.id],
    )
    const report = rows[0]
    if (!report) {
      res.status(404).json({ success: false, message: 'Laporan tidak ditemukan.' })
      return
    }
    if (req.user!.role !== 'admin' && report.reporter_id !== req.user!.id) {
      res.status(403).json({ success: false, message: 'Ini bukan laporan Anda.' })
      return
    }
    if (req.user!.role !== 'admin' && report.status !== 'menunggu') {
      res.status(422).json({
        success: false,
        message: 'Foto hanya dapat dihapus saat status menunggu.',
      })
      return
    }

    const [photos] = await pool.execute<RowDataPacket[]>(
      "SELECT id, is_cover FROM report_photos WHERE id = ? AND report_id = ? AND type = 'before' LIMIT 1",
      [req.params.photoId, report.id]
    )
    if (!photos[0]) {
      res.status(404).json({ success: false, message: 'Foto tidak ditemukan.' })
      return
    }

    const connection = await pool.getConnection()
    try {
      await connection.beginTransaction()
      await connection.execute('DELETE FROM report_photos WHERE id = ?', [req.params.photoId])
      
      // If deleted photo was cover, assign another one to be cover
      if (photos[0].is_cover) {
        const [remaining] = await connection.execute<RowDataPacket[]>(
          "SELECT id FROM report_photos WHERE report_id = ? AND type = 'before' ORDER BY created_at LIMIT 1",
          [report.id]
        )
        if (remaining[0]) {
          await connection.execute('UPDATE report_photos SET is_cover = 1 WHERE id = ?', [remaining[0].id])
        }
      }
      
      await writeAudit({
        actorId: req.user!.id,
        action: 'report.photo.deleted',
        entityType: 'report',
        entityId: report.id,
      })
      await connection.commit()
      res.json({ success: true, message: 'Foto berhasil dihapus.' })
    } catch (error) {
      try { await connection.rollback() } catch (e) { console.error('[ROLLBACK ERROR]', e) }
      throw error
    } finally {
      connection.release()
    }
  }),
)

router.post(
  '/:id/photos/before',
  requireAuth,
  requireRole('reporter', 'admin'),
  upload.array('photos', 3),
  asyncHandler(async (req, res) => {
    const files = (req.files as Express.Multer.File[]) ?? []
    if (files.length === 0) {
      res.status(422).json({ success: false, message: 'Foto wajib diunggah.' })
      return
    }
    const [rows] = await pool.execute<ReportRow[]>(
      'SELECT id, reporter_id, status FROM reports WHERE id = ? LIMIT 1',
      [req.params.id],
    )
    const report = rows[0]
    if (!report) {
      res.status(404).json({ success: false, message: 'Laporan tidak ditemukan.' })
      return
    }
    if (req.user!.role !== 'admin' && report.reporter_id !== req.user!.id) {
      res.status(403).json({ success: false, message: 'Ini bukan laporan Anda.' })
      return
    }
    if (req.user!.role !== 'admin' && report.status !== 'menunggu') {
      res.status(422).json({
        success: false,
        message: 'Foto hanya dapat ditambah saat status menunggu.',
      })
      return
    }

    const [existing] = await pool.execute<RowDataPacket[]>(
      "SELECT count(*) as count, max(is_cover) as has_cover FROM report_photos WHERE report_id = ? AND type = 'before'",
      [report.id]
    )
    const currentCount = existing[0].count
    if (currentCount + files.length > 3) {
      res.status(422).json({ success: false, message: `Maksimal 3 foto. Saat ini Anda memiliki ${currentCount} foto.` })
      return
    }
    const needsCover = existing[0].has_cover === 0

    const connection = await pool.getConnection()
    try {
      await connection.beginTransaction()
      const addedUrls = []
      for (const [index, file] of files.entries()) {
        const url = `${env.storageBaseUrl}/${file.filename}`
        const isCover = (needsCover && index === 0) ? 1 : 0
        await connection.execute(
          `INSERT INTO report_photos
            (report_id, storage_path, url, is_cover, type, uploaded_by)
           VALUES (?, ?, ?, ?, 'before', ?)`,
          [report.id, file.filename, url, isCover, req.user!.id],
        )
        addedUrls.push(url)
      }
      await writeAudit({
        actorId: req.user!.id,
        action: 'report.photo.added',
        entityType: 'report',
        entityId: report.id,
      })
      await connection.commit()
      res.status(201).json({ success: true, data: { urls: addedUrls } })
    } catch (error) {
      try { await connection.rollback() } catch (e) { console.error('[ROLLBACK ERROR]', e) }
      throw error
    } finally {
      connection.release()
    }
  }),
)

router.get(
  '/:id/comments',
  optionalAuth,
  asyncHandler(async (req, res) => {
    const [rows] = await pool.execute<RowDataPacket[]>(
      `SELECT c.id, c.content, c.created_at AS createdAt,
              p.full_name AS userName, p.role AS userRole, p.avatar_url AS userAvatar
       FROM report_comments c
       JOIN profiles p ON p.id = c.user_id
       WHERE c.report_id = ?
       ORDER BY c.created_at ASC`,
      [req.params.id]
    )
    res.json({ success: true, data: rows })
  })
)

router.post(
  '/:id/comments',
  requireAuth,
  body('content').trim().notEmpty(),
  asyncHandler(async (req, res) => {
    const errors = validationResult(req)
    if (!errors.isEmpty()) {
      res.status(422).json({ success: false, message: 'Isi komentar tidak boleh kosong.' })
      return
    }

    const { content } = req.body as { content: string }
    
    // Pastikan laporan ada
    const [reports] = await pool.execute<RowDataPacket[]>(
      'SELECT id, reporter_id FROM reports WHERE id = ? LIMIT 1',
      [req.params.id]
    )
    
    if (!reports[0]) {
      res.status(404).json({ success: false, message: 'Laporan tidak ditemukan' })
      return
    }

    const [result] = await pool.execute<ResultSetHeader>(
      'INSERT INTO report_comments (report_id, user_id, content) VALUES (?, ?, ?)',
      [req.params.id, req.user!.id, content]
    )

    // Notifikasi jika komentar baru dibuat oleh orang lain selain pelapor
    if (req.user!.id !== reports[0].reporter_id) {
      await pool.execute(
        `INSERT INTO notifications (user_id, type, title, message, report_id)
         VALUES (?, 'report_assigned', 'Komentar baru pada laporan Anda', ?, ?)`,
        [reports[0].reporter_id, `Ada komentar baru pada laporan #${req.params.id}.`, req.params.id]
      )
    }

    res.status(201).json({ 
      success: true, 
      data: { id: result.insertId, content, createdAt: new Date().toISOString() } 
    })
  })
)

export default router
