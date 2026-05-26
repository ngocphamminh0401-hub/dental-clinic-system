'use client'

import { X, Dot } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useWorkspaceStore } from '@/store/workspace.store'
import { WorkspaceRenderer } from '@/components/workspace/WorkspaceRenderer'
import { getModule } from '@/lib/modules.config'
import { DynamicIcon } from '@/components/ui/dynamic-icon'

export function WorkspaceArea() {
  const { tabs, activeTabId, closeTab, activateTab } = useWorkspaceStore()

  return (
    <div className="flex-1 flex flex-col min-h-0 overflow-hidden">

      {/* ── Document Tab Bar ──────────────────────────────────────────────── */}
      <div className="h-[34px] bg-slate-200 border-b border-slate-300 flex items-end shrink-0 overflow-x-auto overflow-y-hidden scrollbar-none pl-1 pr-2 gap-0.5">
        {tabs.map((tab) => {
          const isActive = tab.id === activeTabId
          const mod = getModule(tab.moduleId)

          return (
            <div
              key={tab.id}
              onClick={() => activateTab(tab.id)}
              className={cn(
                'group flex items-center gap-1.5 h-[28px] pl-2.5 pr-1.5 rounded-t-md cursor-pointer',
                'border border-b-0 text-[11px] font-medium select-none transition-colors shrink-0',
                'max-w-[200px] min-w-[90px] relative',
                isActive
                  ? [
                      'bg-white border-slate-300 text-slate-800 shadow-[0_-1px_3px_0_rgba(0,0,0,.06)]',
                      'after:absolute after:bottom-[-1px] after:inset-x-0 after:h-px after:bg-white',
                    ]
                  : 'bg-slate-300/60 border-slate-300/40 text-slate-500 hover:bg-slate-100 hover:text-slate-700',
              )}
            >
              {/* Module color dot */}
              <div className={cn('h-2 w-2 rounded-full shrink-0', mod.accentBg)} />

              {/* Dirty indicator */}
              {tab.isDirty && (
                <Dot className="h-4 w-4 text-blue-500 shrink-0 -mx-1" />
              )}

              <span className="truncate flex-1">{tab.title}</span>

              {tab.closeable && (
                <button
                  onClick={(e) => { e.stopPropagation(); closeTab(tab.id) }}
                  className={cn(
                    'h-4 w-4 rounded flex items-center justify-center shrink-0 ml-0.5',
                    'text-slate-400 hover:text-slate-700 hover:bg-slate-200',
                    'opacity-0 group-hover:opacity-100 transition-opacity',
                    isActive && 'opacity-60',
                  )}
                >
                  <X className="h-2.5 w-2.5" />
                </button>
              )}
            </div>
          )
        })}
      </div>

      {/* ── Content Panels ───────────────────────────────────────────────── */}
      <div className="flex-1 overflow-hidden min-h-0 bg-slate-100">
        {tabs.length === 0 ? (
          <EmptyWorkspace />
        ) : (
          tabs.map((tab) => (
            <div
              key={tab.id}
              className={cn(
                'h-full w-full',
                tab.id === activeTabId ? 'flex flex-col' : 'hidden',
              )}
            >
              <WorkspaceRenderer tab={tab} />
            </div>
          ))
        )}
      </div>
    </div>
  )
}

function EmptyWorkspace() {
  return (
    <div className="h-full flex flex-col items-center justify-center gap-3 text-slate-400">
      <DynamicIcon name="LayoutDashboard" className="h-12 w-12 opacity-20" />
      <p className="text-sm font-medium">Chọn module từ thanh điều hướng để bắt đầu</p>
    </div>
  )
}
