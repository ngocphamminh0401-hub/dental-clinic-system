'use client'

import { useAuthStore } from '@/store/auth.store'
import { LoginScreen } from '@/components/auth/LoginScreen'
import { AppHeader } from './AppHeader'
import { TopRibbon } from './TopRibbon'
import { SecondaryToolbar } from './SecondaryToolbar'
import { WorkspaceArea } from './WorkspaceArea'
import { StatusBar } from './StatusBar'

export function MainLayout() {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated)

  if (!isAuthenticated()) {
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
