import {
  appliedMigrations,
  createDatabase,
  createMigrationConnection,
  ensureMigrationTable,
  migrationFiles,
  readMigration,
} from './migration-utils.js'

async function migrate() {
  await createDatabase()
  const connection = await createMigrationConnection()

  try {
    await ensureMigrationTable(connection)
    const applied = new Set((await appliedMigrations(connection)).map((migration) => migration.name))
    const files = await migrationFiles()
    const pending = files.filter((file) => !applied.has(file))

    if (pending.length === 0) {
      console.log('Database sudah terbaru. Tidak ada migration baru.')
      return
    }

    for (const file of pending) {
      console.log(`Menjalankan migration: ${file}`)
      const sql = await readMigration(file)

      await connection.beginTransaction()
      try {
        await connection.query(sql)
        await connection.execute(
          'INSERT INTO schema_migrations (name) VALUES (?)',
          [file],
        )
        await connection.commit()
        console.log(`Selesai: ${file}`)
      } catch (error) {
        await connection.rollback()
        throw error
      }
    }

    console.log(`${pending.length} migration berhasil dijalankan.`)
  } finally {
    await connection.end()
  }
}

migrate().catch((error) => {
  console.error('Migration gagal.')
  console.error(error instanceof Error ? error.message : error)
  process.exit(1)
})

