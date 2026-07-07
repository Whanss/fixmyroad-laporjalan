import { Router } from 'express'
import type { RowDataPacket } from 'mysql2'
import { pool } from '../db/pool.js'
import { requireAuth, requireRole } from '../middleware/auth.js'
import { asyncHandler } from '../utils/async-handler.js'

const router = Router()
router.use(requireAuth, requireRole('officer', 'admin'))

interface FilterResult {
  where: string
  values: Array<string>
}

function reportFilters(
  query: Record<string, unknown>,
  user: Express.Request['user'],
): FilterResult {
  const clauses: string[] = []
  const values: string[] = []

  if (user?.role === 'officer') {
    clauses.push('r.region_id = ?')
    values.push(user.regionId ?? '')
  } else if (typeof query.regionId === 'string' && query.regionId) {
    clauses.push('r.region_id = ?')
    values.push(query.regionId)
  }
  if (typeof query.dateFrom === 'string' && query.dateFrom) {
    clauses.push('DATE(r.created_at) >= ?')
    values.push(query.dateFrom)
  }
  if (typeof query.dateTo === 'string' && query.dateTo) {
    clauses.push('DATE(r.created_at) <= ?')
    values.push(query.dateTo)
  }
  if (typeof query.category === 'string' && query.category) {
    clauses.push('r.category = ?')
    values.push(query.category)
  }
  if (typeof query.severity === 'string' && query.severity) {
    clauses.push('r.severity = ?')
    values.push(query.severity)
  }
  if (typeof query.status === 'string' && query.status) {
    clauses.push('r.status = ?')
    values.push(query.status)
  }

  return {
    where: clauses.length ? `WHERE ${clauses.join(' AND ')}` : '',
    values,
  }
}

router.get(
  '/summary',
  asyncHandler(async (req, res) => {
    const filter = reportFilters(req.query, req.user)

    const [overviewRows] = await pool.execute<RowDataPacket[]>(
      `SELECT
         COUNT(*) AS total,
         SUM(r.status = 'menunggu') AS waiting,
         SUM(r.status = 'diverifikasi') AS verified,
         SUM(r.status = 'diproses') AS inProgress,
         SUM(r.status = 'selesai') AS completed,
         SUM(r.status = 'ditolak') AS rejected,
         ROUND(
           CASE WHEN COUNT(*) = 0 THEN 0
                ELSE SUM(r.status = 'selesai') * 100 / COUNT(*) END,
           2
         ) AS completionRate
       FROM reports r
       ${filter.where}`,
      filter.values,
    )

    const [byCategory] = await pool.execute<RowDataPacket[]>(
      `SELECT r.category AS label, COUNT(*) AS total
       FROM reports r
       ${filter.where}
       GROUP BY r.category
       ORDER BY total DESC`,
      filter.values,
    )
    const [bySeverity] = await pool.execute<RowDataPacket[]>(
      `SELECT r.severity AS label, COUNT(*) AS total
       FROM reports r
       ${filter.where}
       GROUP BY r.severity
       ORDER BY FIELD(r.severity, 'berat', 'sedang', 'ringan')`,
      filter.values,
    )
    const [byStatus] = await pool.execute<RowDataPacket[]>(
      `SELECT r.status AS label, COUNT(*) AS total
       FROM reports r
       ${filter.where}
       GROUP BY r.status
       ORDER BY FIELD(r.status, 'menunggu', 'diverifikasi', 'diproses', 'selesai', 'ditolak')`,
      filter.values,
    )
    const [byRegion] = await pool.execute<RowDataPacket[]>(
      `SELECT COALESCE(rg.name, 'Tanpa wilayah') AS label, COUNT(*) AS total,
              SUM(r.status = 'selesai') AS completed
       FROM reports r
       LEFT JOIN regions rg ON rg.id = r.region_id
       ${filter.where}
       GROUP BY r.region_id, rg.name
       ORDER BY total DESC`,
      filter.values,
    )
    const [responseTime] = await pool.execute<RowDataPacket[]>(
      `SELECT ROUND(AVG(TIMESTAMPDIFF(HOUR, r.created_at, h.created_at)), 1)
                AS averageVerificationHours
       FROM reports r
       JOIN (
         SELECT report_id, MIN(created_at) AS created_at
         FROM report_status_history
         WHERE new_status = 'diverifikasi'
         GROUP BY report_id
       ) h ON h.report_id = r.id
       ${filter.where}`,
      filter.values,
    )

    res.json({
      success: true,
      data: {
        overview: overviewRows[0],
        averageVerificationHours:
          Number(responseTime[0]?.averageVerificationHours) || 0,
        byCategory,
        bySeverity,
        byStatus,
        byRegion,
      },
    })
  }),
)

function csvCell(value: unknown): string {
  if (value == null) return ''
  const text = String(value)
  return /[",\r\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text
}

router.get(
  '/export.csv',
  asyncHandler(async (req, res) => {
    const filter = reportFilters(req.query, req.user)
    const [rows] = await pool.execute<RowDataPacket[]>(
      `SELECT r.id, r.title, r.category, r.severity, r.status,
              r.address, rg.name AS region,
              p.full_name AS reporter,
              r.upvote_count AS upvotes,
              r.created_at AS createdAt,
              r.updated_at AS updatedAt
       FROM reports r
       LEFT JOIN regions rg ON rg.id = r.region_id
       JOIN profiles p ON p.id = r.reporter_id
       ${filter.where}
       ORDER BY r.created_at DESC`,
      filter.values,
    )

    const headers = [
      'ID',
      'Judul',
      'Kategori',
      'Severity',
      'Status',
      'Alamat',
      'Wilayah',
      'Reporter',
      'Upvote',
      'Dibuat',
      'Diperbarui',
    ]
    const lines = [
      headers.map(csvCell).join(','),
      ...rows.map((row) =>
        [
          row.id,
          row.title,
          row.category,
          row.severity,
          row.status,
          row.address,
          row.region,
          row.reporter,
          row.upvotes,
          new Date(row.createdAt).toISOString(),
          new Date(row.updatedAt).toISOString(),
        ]
          .map(csvCell)
          .join(','),
      ),
    ]

    const stamp = new Date().toISOString().slice(0, 10)
    res.setHeader('Content-Type', 'text/csv; charset=utf-8')
    res.setHeader(
      'Content-Disposition',
      `attachment; filename="fixmyroad-reports-${stamp}.csv"`,
    )
    res.send(`\uFEFF${lines.join('\r\n')}`)
  }),
)

export default router

