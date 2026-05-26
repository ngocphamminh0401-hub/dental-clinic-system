'use client'

import { useEffect, useState } from 'react'
import { format } from 'date-fns'
import { vi } from 'date-fns/locale'
import { Circle, Wifi, Database, User } from 'lucide-react'
import { useWorkspaceStore } from '@/store/workspace.store'
import { getModule } from '@/lib/modules.config'

export function StatusBar() {
  const [now, setNow] = useState<Date | null>(null)
  const { tabs, activeTabId, activeModuleId, selectionCount } = useWorkspaceStore()
  const mod = getModule(activeModuleId)
  const activeTab = tabs.find(t => t.id === activeTabId)

  // Hydration-safe clock
  useEffect(() => {
    setNow(new Date())
    const id = setInterval(() => setNow(new Date()), 1000)
    return () => clearInterval(id)
  }, [])

  return (
    <footer className="h-6 bg-slate-900 border-t border-slate-700/60 flex items-center px-3 text-[11px] text-slate-500 shrink-0 gap-3 overflow-hidden">

      {/* Connection */}
      <div className="flex items-center gap-1">
        <Circle className="h-1.5 w-1.5 fill-emerald-400 text-emerald-400" />
        <span className="text-slate-400">Đã kết nối</span>
      </div>

      <span className="text-slate-700">|</span>

      {/* DB */}
      <div className="flex items-center gap-1">
        <Database className="h-3 w-3" />
        <span>PostgreSQL</span>
      </div>

      <span className="text-slate-700">|</span>

      {/* Active module */}
      <span>
        <span className="text-slate-500">Module:</span>{' '}
        <span className="text-slate-300 font-medium">{mod.label}</span>
      </span>

      {/* Active tab */}
      {activeTab && (
        <>
          <span className="text-slate-700">›</span>
          <span className="text-slate-400 truncate max-w-[180px]">{activeTab.title}</span>
        </>
      )}

      {/* Selection */}
      {selectionCount > 0 && (
        <>
          <span className="text-slate-700">|</span>
          <span className="text-blue-400">{selectionCount} mục đang chọn</span>
        </>
      )}

      <div className="flex-1" />

      {/* Right side */}
      <div className="flex items-center gap-3 shrink-0">
        <div className="flex items-center gap-1">
          <User className="h-3 w-3" />
          <span className="text-slate-400">Nguyễn Văn Admin</span>
        </div>

        <span className="text-slate-700">|</span>

        <div className="flex items-center gap-1">
          <Wifi className="h-3 w-3" />
          <span>v1.0.0</span>
        </div>

        <span className="text-slate-700">|</span>

        {now ? (
          <>
            <span className="text-slate-200 font-mono tabular-nums">
              {format(now, 'HH:mm:ss')}
            </span>
            <span>
              {format(now, 'EEEE, dd/MM/yyyy', { locale: vi })}
            </span>
          </>
        ) : (
          <span className="text-slate-600">--:--:--</span>
        )}
      </div>
    </footer>
  )
}
