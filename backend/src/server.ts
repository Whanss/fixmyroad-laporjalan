import { app } from './app.js'
import { env } from './config/env.js'
import { pool } from './db/pool.js'

async function start() {
  await pool.query('SELECT 1')
  app.listen(env.port, () => {
    console.log(`LaporJalan API berjalan di http://localhost:${env.port}`)
  })
}

start().catch((error) => {
  console.error('Gagal menjalankan server. Pastikan MySQL aktif dan .env sudah benar.')
  console.error(error)
  process.exit(1)
})

