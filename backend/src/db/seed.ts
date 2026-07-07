import fs from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import bcrypt from 'bcryptjs'
import { createMigrationConnection } from './migration-utils.js'

const currentDir = path.dirname(fileURLToPath(import.meta.url))

async function seed() {
  const connection = await createMigrationConnection()

  try {
    const sql = await fs.readFile(path.join(currentDir, 'seed.sql'), 'utf8')
    await connection.query(sql)

    const passwordHash = await bcrypt.hash('Password123!', 12)
    const users = [
      ['usr-admin', 'Admin FixMyRoad', 'admin@fixmyroad.id', 'admin', null],
      ['usr-off-praya', 'Haerul Anwar', 'haerul@pu-loteng.go.id', 'officer', 'reg-pry'],
      ['usr-off-pujut', 'Baiq Nuraini', 'nuraini@pu-loteng.go.id', 'officer', 'reg-pjt'],
      ['usr-rep-sahrul', 'Sahrul', 'sahrul@gmail.com', 'reporter', null],
      ['usr-rep-mariam', 'Mariam', 'mariam@gmail.com', 'reporter', null],
      ['usr-rep-hendra', 'Lalu Hendra', 'hendra@gmail.com', 'reporter', null],
    ] as const

    for (const [id, fullName, email, role, regionId] of users) {
      await connection.execute(
        `INSERT IGNORE INTO profiles
          (id, full_name, email, password, role, region_id, is_suspended)
         VALUES (?, ?, ?, ?, ?, ?, 0)
        `,
        [id, fullName, email, passwordHash, role, regionId],
      )
    }

    const reports = [
      [
        1001,
        'usr-rep-sahrul',
        'Jalan berlubang depan Pasar Renteng',
        'Lubang besar di tengah jalan dan membahayakan pengendara.',
        'jalan_rusak',
        'berat',
        'menunggu',
        -8.7123,
        116.2765,
        'Depan Pasar Renteng, Praya',
        'reg-pry',
      ],
      [
        1002,
        'usr-rep-mariam',
        'Lampu jalan mati di jalur permukiman',
        'Empat titik lampu mati dan jalan menjadi gelap pada malam hari.',
        'lampu_jalan',
        'sedang',
        'diverifikasi',
        -8.718,
        116.271,
        'Jalan Diponegoro, Praya',
        'reg-pry',
      ],
      [
        1003,
        'usr-rep-hendra',
        'Drainase tersumbat menuju Mandalika',
        'Air meluap ke badan jalan setiap hujan deras.',
        'drainase',
        'berat',
        'diproses',
        -8.8542,
        116.2891,
        'Jalan Bypass Mandalika, Pujut',
        'reg-pjt',
      ],
      [
        1004,
        'usr-rep-sahrul',
        'Rambu tikungan rusak',
        'Rambu peringatan hampir roboh dan sulit terlihat.',
        'rambu',
        'ringan',
        'selesai',
        -8.732,
        116.294,
        'Jalan Raya Praya-Selong',
        'reg-prt',
      ],
    ] as const

    for (const report of reports) {
      await connection.execute(
        `INSERT IGNORE INTO reports
          (id, reporter_id, title, description, category, severity, status,
           lat, lng, address, region_id)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [...report],
      )
    }

    for (const report of reports) {
      const reportId = report[0]
      const status = report[6]
      const actorId =
        report[10] === 'reg-pjt' ? 'usr-off-pujut' : 'usr-off-praya'

      const [history] = await connection.execute<import('mysql2').RowDataPacket[]>(
        'SELECT id FROM report_status_history WHERE report_id = ? LIMIT 1',
        [reportId],
      )
      if (history.length === 0) {
        await connection.execute(
          `INSERT INTO report_status_history
            (report_id, old_status, new_status, changed_by, note)
           VALUES (?, NULL, 'menunggu', ?, 'Laporan demo dibuat')`,
          [reportId, report[1]],
        )
        if (status !== 'menunggu') {
          await connection.execute(
            `INSERT INTO report_status_history
              (report_id, old_status, new_status, changed_by, note)
             VALUES (?, 'menunggu', ?, ?, 'Status demo diperbarui petugas')`,
            [reportId, status, actorId],
          )
        }
      }
    }

    console.log('Seed wilayah, akun demo, dan laporan demo berhasil dimasukkan.')
    console.log('Password seluruh akun demo: Password123!')
  } finally {
    await connection.end()
  }
}

seed().catch((error) => {
  console.error('Seed gagal. Jalankan migration terlebih dahulu.')
  console.error(error instanceof Error ? error.message : error)
  process.exit(1)
})
