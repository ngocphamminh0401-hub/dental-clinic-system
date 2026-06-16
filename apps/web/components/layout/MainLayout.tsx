'use client'

import { useEffect, useState } from 'react'
import { useAuthStore } from '@/store/auth.store'
import { LoginScreen } from '@/components/auth/LoginScreen'
import { AppHeader } from './AppHeader'
import { TopRibbon } from './TopRibbon'
import { SecondaryToolbar } from './SecondaryToolbar'
import { WorkspaceArea } from './WorkspaceArea'
import { StatusBar } from './StatusBar'

export function MainLayout() {
  const [mounted, setMounted] = useState(false)
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated())

  useEffect(() => { setMounted(true) }, [])

  // Server và lần render đầu tiên trên client đều render cùng một div → không hydration mismatch
  if (!mounted) {
    return <div className="h-screen w-screen bg-slate-900" />
  }

  if (!isAuthenticated) {
    return <LoginScreen />
  }

  return (
    <div className="h-screen w-screen overflow-hidden flex flex-col bg-slate-900 antialiased">
      <AppHeader />
      <TopRibbon />
      <SecondaryToolbar />
      <WorkspaceArea />
      <StatusBar />
    </div>
  )
}
