import type { ErrorRequestHandler } from 'express'
import multer from 'multer'

export const errorHandler: ErrorRequestHandler = (error, _req, res, _next) => {
  console.error(error)

  if (error instanceof multer.MulterError) {
    res.status(400).json({ success: false, message: `Upload gagal: ${error.message}` })
    return
  }

  const isProd = process.env.NODE_ENV === 'production'
  const message = error instanceof Error 
    ? (isProd ? 'Terjadi kesalahan pada server.' : error.message)
    : 'Terjadi kesalahan pada server.'

  res.status(500).json({
    success: false,
    message,
  })
}

