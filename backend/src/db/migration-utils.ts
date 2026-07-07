import fs from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import mysql, { type Connection, type RowDataPacket } from 'mysql2/promise'
import { env } from '../config/env.js'

const currentDir = path.dirname(fileURLToPath(import.meta.url))
export const migrationsDir = path.join(currentDir, 'migrations')

export interface MigrationRow extends RowDataPacket {
  name: string
  applied_at: Date
}

export async function createDatabase(): Promise<void> {
  const connection = await mysql.createConnection({
    host: env.dbHost,
    port: env.dbPort,
    user: env.dbUser,
    password: env.dbPass,
  })

  try {
    const database = mysql.escapeId(env.dbName)
    await connection.query(
      `CREATE DATABASE IF NOT EXISTS ${database}
       CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`,
    )
  } finally {
    await connection.end()
  }
}

export async function createMigrationConnection(): Promise<Connection> {
  return mysql.createConnection({
    host: env.dbHost,
    port: env.dbPort,
    user: env.dbUser,
    password: env.dbPass,
    database: env.dbName,
    multipleStatements: true,
  })
}

export async function ensureMigrationTable(connection: Connection): Promise<void> {
  await connection.query(`
    CREATE TABLE IF NOT EXISTS schema_migrations (
      id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
      name VARCHAR(255) NOT NULL UNIQUE,
      applied_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
    )
  `)
}

export async function migrationFiles(): Promise<string[]> {
  const files = await fs.readdir(migrationsDir)
  return files.filter((file) => file.endsWith('.sql')).sort()
}

export async function appliedMigrations(connection: Connection): Promise<MigrationRow[]> {
  const [rows] = await connection.query<MigrationRow[]>(
    'SELECT name, applied_at FROM schema_migrations ORDER BY name',
  )
  return rows
}

export async function readMigration(name: string): Promise<string> {
  return fs.readFile(path.join(migrationsDir, name), 'utf8')
}

