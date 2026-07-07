import {
  appliedMigrations,
  createMigrationConnection,
  ensureMigrationTable,
  migrationFiles,
} from './migration-utils.js'

async function status() {
  const connection = await createMigrationConnection()

  try {
    await ensureMigrationTable(connection)
    const files = await migrationFiles()
    const applied = new Set((await appliedMigrations(connection)).map((migration) => migration.name))

    console.log('Status migration FixMyRoad:')
    for (const file of files) {
      console.log(`${applied.has(file) ? '[DONE]' : '[TODO]'} ${file}`)
    }
  } finally {
    await connection.end()
  }
}

status().catch((error) => {
  console.error('Tidak dapat membaca status migration.')
  console.error(error instanceof Error ? error.message : error)
  process.exit(1)
})

