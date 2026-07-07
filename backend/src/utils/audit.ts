import type { PoolConnection } from 'mysql2/promise'
import { pool } from '../db/pool.js'

interface AuditEntry {
  actorId: string | null
  action: string
  entityType: string
  entityId?: string | number | null
  details?: Record<string, unknown> | null
}

export async function writeAudit(
  entry: AuditEntry,
  connection?: PoolConnection,
): Promise<void> {
  const executor = connection ?? pool
  await executor.execute(
    `INSERT INTO audit_logs
      (actor_id, action, entity_type, entity_id, details)
     VALUES (?, ?, ?, ?, ?)`,
    [
      entry.actorId,
      entry.action,
      entry.entityType,
      entry.entityId == null ? null : String(entry.entityId),
      entry.details ? JSON.stringify(entry.details) : null,
    ],
  )
}

