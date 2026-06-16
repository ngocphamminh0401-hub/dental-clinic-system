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
  const {
    activeModuleId, activeTabId, tabs,
    selectionCount, isRefreshing, triggerAction, openTab,
  } = useWorkspaceStore()

  const mod = getModule(activeModuleId)
  const activeTab = tabs.find(t => t.id === activeTabId)

  // ── Sub-view navigation ribbon (e.g. Danh Mục) ──────────────────────────
  if (mod.subViews?.length) {
    return (
      <div
        className="bg-gray-50 border-b flex items-center px-1.5 gap-0.5 shrink-0 overflow-x-auto scrollbar-none select-none"
        style={{ minHeight: 64 }}
      >
        {mod.subViews.map((view) => {
          const isActive = activeTab?.componentKey === view.componentKey
          return (
            <button
              key={view.id}
              onClick={() =>
                openTab({
                  title: view.tabTitle,
                  moduleId: mod.id,
                  componentKey: view.componentKey,
                  closeable: true,
                })
              }
              className={cn(
                'flex flex-col items-center justify-center gap-[3px] py-1 px-1.5 rounded',
                'min-w-[72px] max-w-[86px] h-[54px] text-center cursor-pointer shrink-0',
                'border transition-colors',
                isActive
                  ? 'bg-teal-50 border-teal-300 text-teal-700'
                  : 'border-transparent text-gray-600 hover:bg-gray-100 hover:border-gray-200 hover:text-gray-900',
              )}
            >
              <DynamicIcon
                name={view.iconName}
                className={cn(
                  'h-5 w-5 shrink-0',
                  isActive ? 'text-teal-600' : 'text-gray-500',
                )}
              />
              <span className="text-[9.5px] font-medium leading-tight text-center line-clamp-2 w-full">
                {view.label}
              </span>
            </button>
          )
        })}
      </div>
    )
  }

  // ── Action icon ribbon (all other modules) ───────────────────────────────
  return (
    <TooltipProvider delayDuration={400}>
      <div
        className="bg-gray-50 border-b flex items-center px-2 gap-0.5 shrink-0 overflow-x-auto scrollbar-none select-none"
        style={{ minHeight: 64 }}
      >
        {mod.toolbarItems.map((item, i) => {
          if (item.kind === 'separator') {
            return (
              <Separator
                key={`sep-${i}`}
                orientation="vertical"
                className="h-8 bg-gray-300 mx-1 shrink-0"
              />
            )
          }

          const disabled = !!(item.requiresSelection && selectionCount === 0)
          const isRefreshBtn = item.id === 'refresh'

          return (
            <Tooltip key={item.id}>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  disabled={disabled}
                  onClick={() => triggerAction(item.id)}
                  className={cn(
                    'h-[54px] min-w-[52px] max-w-[72px] px-1.5 flex flex-col items-center justify-center gap-[3px] rounded shrink-0',
                    'text-gray-600 hover:text-gray-900 hover:bg-gray-200',
                    'disabled:opacity-35 disabled:pointer-events-none',
                    item.variant === 'destructive' &&
                      'hover:text-red-600 hover:bg-red-50',
                  )}
                >
                  <DynamicIcon
                    name={item.iconName}
                    className={cn(
                      'h-[18px] w-[18px]',
                      isRefreshBtn && isRefreshing && 'animate-spin',
                    )}
                  />
                  <span className="text-[9px] font-medium leading-tight text-center line-clamp-2 max-w-full whitespace-normal">
                    {item.label}
                  </span>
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

        <div className="flex-1" />

        {/* Quick search — right side of action ribbon */}
        <div className="hidden md:flex items-center relative mr-1 self-center">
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
