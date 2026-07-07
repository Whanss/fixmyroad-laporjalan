declare namespace Express {
  interface Request {
    user?: {
      id: string
      role: 'reporter' | 'officer' | 'admin'
      regionId: string | null
    }
  }
}

