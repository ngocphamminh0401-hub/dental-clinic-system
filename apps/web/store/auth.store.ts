'use client'

import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export interface AuthUser {
  maTK: string
  tenDangNhap: string
  vaiTro: 'admin' | 'bacsi' | 'letan' | 'ketoan' | 'kithuat'
  hoTen: string
  maNV: string | null
}

interface AuthState {
  user: AuthUser | null
  accessToken: string | null
  setAuth: (user: AuthUser, token: string) => void
  logout: () => void
  isAuthenticated: () => boolean
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      accessToken: null,

      setAuth: (user, accessToken) => set({ user, accessToken }),

      logout: () => set({ user: null, accessToken: null }),

      isAuthenticated: () => {
        const { accessToken } = get()
        if (!accessToken) return false
        try {
          const payload = JSON.parse(atob(accessToken.split('.')[1]))
          return payload.exp * 1000 > Date.now()
        } catch {
          return false
        }
      },
    }),
    {
      name: 'dental-auth',
      partialize: (s) => ({ user: s.user, accessToken: s.accessToken }),
    },
  ),
)

export function getStoredToken(): string | null {
  if (typeof window === 'undefined') return null
  try {
    const raw = localStorage.getItem('dental-auth')
    if (!raw) return null
    return (JSON.parse(raw)?.state?.accessToken as string) ?? null
  } catch {
    return null
  }
}
