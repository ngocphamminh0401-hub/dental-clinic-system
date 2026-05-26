'use client'

import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip'
import { DynamicIcon } from '@/components/ui/dynamic-icon'
import { useWorkspaceStore } from '@/store/workspace.store'
import { getModule } from '@/lib/modules.config'

export function SecondaryToolbar() {
  const { activeModuleId, selectionCount } = useWorkspaceStore()
  const mod = getModule(activeModuleId)

  return (
    <TooltipProvider delayDuration={400}>
      <div className="h-10 bg-gray-50 border-b border-gray-200 flex items-center px-2 gap-0.5 shrink-0 overflow-x-auto scrollbar-none select-none">

        {mod.toolbarItems.map((item, i) => {
          if (item.kind === 'separator') {
            return (
              <Separator
                key={`sep-${i}`}
                orientation="vertical"
                className="h-5 bg-gray-300 mx-1 shrink-0"
              />
            )
          }

          const disabled = !!(item.requiresSelection && selectionCount === 0)

          return (
            <Tooltip key={item.id}>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="sm"
                  disabled={disabled}
                  className={cn(
                    'h-7 px-2 gap-1.5 text-[11px] font-medium shrink-0 rounded',
                    'text-gray-600 hover:text-gray-900 hover:bg-gray-200',
                    'disabled:opacity-35 disabled:pointer-events-none',
                    item.variant === 'destructive' &&
                      'hover:text-red-600 hover:bg-red-50',
                  )}
                >
                  <DynamicIcon name={item.iconName} className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline whitespace-nowrap">{item.label}</span>
                </Button>
              </TooltipTrigger>
              <TooltipContent side="bottom" className="text-xs py-1">
                <span>{item.label}</span>
                {item.shortcut && (
                  <kbd className="ml-2 text-[10px] bg-muted px-1 rounded border">
                    {item.shortcut}
                  </kbd>
                )}
                {item.requiresSelection && selectionCount === 0 && (
                  <p className="text-yellow-500 text-[10px] mt-0.5">
                    Chọn một mục để kích hoạt
                  </p>
                )}
              </TooltipContent>
            </Tooltip>
          )
        })}

        {/* Quick search — right-aligned */}
        <div className="flex-1" />
        <div className="hidden md:flex items-center relative mr-1">
          <DynamicIcon
            name="Search"
            className="h-3.5 w-3.5 absolute left-2 text-gray-400 pointer-events-none"
          />
          <input
            type="search"
            placeholder="Tìm kiếm nhanh..."
            className={cn(
              'h-7 w-44 pl-7 pr-2 text-[12px] rounded border border-gray-200',
              'bg-white focus:outline-none focus:ring-1 focus:ring-blue-400',
              'placeholder:text-gray-400',
            )}
          />
        </div>
      </div>
    </TooltipProvider>
  )
}
