import path from 'node:path'
import { fileURLToPath } from 'node:url'
import multer from 'multer'

const currentDir = path.dirname(fileURLToPath(import.meta.url))
export const storageDir = path.resolve(currentDir, '../../storage/report-photos')

const storage = multer.diskStorage({
  destination: storageDir,
  filename: (_req, file, callback) => {
    const extension = file.mimetype === 'image/png' ? '.png' : '.jpg'
    const unique = `${Date.now()}-${Math.round(Math.random() * 1e9)}`
    callback(null, `${unique}${extension}`)
  },
})

export const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024, files: 3 },
  fileFilter: (_req, file, callback) => {
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.mimetype)) {
      callback(new Error('Foto harus berformat JPG, PNG, atau WebP.'))
      return
    }
    callback(null, true)
  },
})

