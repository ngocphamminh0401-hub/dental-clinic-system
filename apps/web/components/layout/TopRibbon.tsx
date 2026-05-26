'use client'

import { cn } from '@/lib/utils'
import { useWorkspaceStore } from '@/store/workspace.store'
import { MODULES } from '@/lib/modules.config'
import type { ModuleId } from '@/types'
import { DynamicIcon } from '@/components/ui/dynamic-icon'

export function TopRibbon() {
  const { activeModuleId, activateModule } = useWorkspaceStore()

  return (
    <nav
      className="h-[52px] bg-slate-800 border-b border-slate-700 flex items-stretch shrink-0 overflow-x-auto overflow-y-hidden scrollbar-none"
      role="tablist"
    >
      {MODULES.map((mod) => {
        const isActive = activeModuleId === mod.id
        return (
          <button
            key={mod.id}
            role="tab"
            aria-selected={isActive}
            onClick={() => activateModule(mod.id as ModuleId)}
            className={cn(
              'flex flex-col items-center justify-center gap-[3px] px-4 min-w-[76px]',
              'text-[11px] font-medium transition-all duration-100 relative shrink-0',
              'focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-blue-400',
              isActive
                ? 'text-white bg-slate-700 after:absolute after:bottom-0 after:inset-x-0 after:h-0.5 after:bg-blue-400'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-700/60',
            )}
          >
            <DynamicIcon name={mod.iconName} className="h-[18px] w-[18px]" />
            <span className="whitespace-nowrap leading-none">{mod.label}</span>
          </button>
        )
      })}

      {/* Spacer so ribbon doesn't look empty on wide screens */}
      <div className="flex-1 border-b-0" />
    </nav>
  )
}
