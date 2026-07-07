import { computed, ref } from 'vue'
import { defineStore } from 'pinia'
import { api, setAccessToken } from '../services/api'
import type { User } from '../types'

export const useAuthStore = defineStore('auth', () => {
  const user = ref<User | null>(null)
  const accessToken = ref<string | null>(null)
  const ready = ref(false)
  const isAuthenticated = computed(() => Boolean(user.value && accessToken.value))

  function applySession(data: { accessToken: string; user: User }) {
    accessToken.value = data.accessToken
    user.value = data.user
    setAccessToken(data.accessToken)
  }

  async function login(email: string, password: string) {
    const response = await api.post('/auth/login', { email, password })
    applySession(response.data.data)
  }

  async function register(fullName: string, email: string, password: string) {
    await api.post('/auth/register', { fullName, email, password })
    await login(email, password)
  }

  async function restoreSession() {
    try {
      const response = await api.post('/auth/refresh')
      if (response.status === 200 && response.data?.data) {
        applySession(response.data.data)
      } else {
        user.value = null
        accessToken.value = null
        setAccessToken(null)
      }
    } catch {
      user.value = null
      accessToken.value = null
      setAccessToken(null)
    } finally {
      ready.value = true
    }
  }

  async function logout() {
    try {
      await api.post('/auth/logout')
    } finally {
      user.value = null
      accessToken.value = null
      setAccessToken(null)
    }
  }

  return {
    user,
    accessToken,
    ready,
    isAuthenticated,
    login,
    register,
    restoreSession,
    logout,
  }
})
