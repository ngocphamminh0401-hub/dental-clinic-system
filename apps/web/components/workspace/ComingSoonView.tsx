'use client'

import { Construction } from 'lucide-react'
import type { WorkspaceTab } from '@/types'

export function ComingSoonView({ tab }: { tab: WorkspaceTab }) {
  return (
    <div className="h-full flex flex-col items-center justify-center gap-3 text-slate-400 bg-slate-50">
      <Construction className="h-10 w-10 opacity-30" />
      <div className="text-center">
        <p className="text-sm font-semibold text-slate-500">Module đang phát triển</p>
        <p className="text-xs text-slate-400 mt-1">
          <code className="bg-slate-100 px-1.5 py-0.5 rounded text-[11px]">
            {tab.componentKey}
          </code>{' '}
          chưa được triển khai
        </p>
      </div>
    </div>
  )
}
