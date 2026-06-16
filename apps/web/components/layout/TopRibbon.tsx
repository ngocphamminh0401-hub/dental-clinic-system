'use client'

import { cn } from '@/lib/utils'
import { useWorkspaceStore } from '@/store/workspace.store'
import { MODULES } from '@/lib/modules.config'
import type { ModuleId } from '@/types'

export function TopRibbon() {
  const { activeModuleId, activateModule } = useWorkspaceStore()

  return (
    <nav
      className="h-9 bg-white border-b border-gray-200 flex items-stretch shrink-0 overflow-x-auto overflow-y-hidden scrollbar-none select-none"
      role="tablist"
    >
      {MODULES.filter((mod) => !mod.hidden).map((mod) => {
        const isActive = activeModuleId === mod.id
        return (
          <button
            key={mod.id}
            role="tab"
            aria-selected={isActive}
            onClick={() => activateModule(mod.id as ModuleId)}
            className={cn(
              'flex items-center gap-1.5 px-3 text-[12px] font-medium whitespace-nowrap shrink-0',
              'border-b-2 transition-colors duration-100',
              'focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-blue-400',
              isActive
                ? 'border-slate-700 text-slate-900 bg-slate-50'
                : 'border-transparent text-slate-500 hover:text-slate-700 hover:bg-slate-50',
            )}
          >
            <span className={cn('w-2 h-2 rounded-full shrink-0', mod.accentBg)} />
            <span>{mod.label}</span>
          </button>
        )
      })}

      {/* Spacer */}
      <div className="flex-1 border-b-2 border-transparent" />
    </nav>
  )
}
