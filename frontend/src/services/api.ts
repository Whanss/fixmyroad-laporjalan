import axios, { type AxiosError, type InternalAxiosRequestConfig } from 'axios'

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? 'http://localhost:3001/api',
  withCredentials: true,
})

let accessToken: string | null = null
let refreshPromise: Promise<string> | null = null

export function setAccessToken(token: string | null) {
  accessToken = token
}

api.interceptors.request.use((config) => {
  if (accessToken) config.headers.Authorization = `Bearer ${accessToken}`
  return config
})

api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const request = error.config as (InternalAxiosRequestConfig & { retried?: boolean }) | undefined
    if (
      error.response?.status !== 401 ||
      !request ||
      request.retried ||
      request.url?.includes('/auth/refresh') ||
      request.url?.includes('/auth/login')
    ) {
      return Promise.reject(error)
    }

    request.retried = true
    refreshPromise ??= api
      .post('/auth/refresh')
      .then((response) => {
        const token = response.data.data.accessToken as string
        setAccessToken(token)
        return token
      })
      .finally(() => {
        refreshPromise = null
      })

    const token = await refreshPromise
    request.headers.Authorization = `Bearer ${token}`
    return api(request)
  },
)

export function errorMessage(error: unknown): string {
  if (axios.isAxiosError(error)) {
    return error.response?.data?.message ?? 'Tidak dapat terhubung ke server.'
  }
  return error instanceof Error ? error.message : 'Terjadi kesalahan.'
}

