'use client'

import * as React from 'react'

const TOAST_LIMIT = 5
const TOAST_REMOVE_DELAY = 5000

export type ToastProps = {
  id: string
  title?: string
  description?: string
  action?: React.ReactNode
  open?: boolean
  onOpenChange?: (open: boolean) => void
}

type ToastState = {
  toasts: ToastProps[]
}

const ToastContext = React.createContext<{
  toasts: ToastProps[]
  toast: (toast: Omit<ToastProps, 'id'>) => void
  dismiss: (id?: string) => void
} | null>(null)

function generateId() {
  return Math.random().toString(36).slice(2)
}

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = React.useState<ToastState>({ toasts: [] })

  const dismiss = React.useCallback((id?: string) => {
    setState((prev) => ({
      toasts: prev.toasts.filter((toast) => (id ? toast.id !== id : false)),
    }))
  }, [])

  const toast = React.useCallback((props: Omit<ToastProps, 'id'>) => {
    const id = generateId()
    setState((prev) => {
      const next = [{ id, ...props }, ...prev.toasts].slice(0, TOAST_LIMIT)
      return { toasts: next }
    })

    setTimeout(() => dismiss(id), TOAST_REMOVE_DELAY)
  }, [dismiss])

  const value = React.useMemo(() => ({ toasts: state.toasts, toast, dismiss }), [state, toast, dismiss])

  return <ToastContext.Provider value={value}>{children}</ToastContext.Provider>
}

export function useToast() {
  const ctx = React.useContext(ToastContext)
  if (!ctx) throw new Error('useToast must be used within ToastProvider')
  return ctx
}
