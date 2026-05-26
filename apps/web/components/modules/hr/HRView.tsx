'use client'

import { useState } from 'react'
import { Users, CalendarDays, Clock, BarChart2 } from 'lucide-react'
import { StaffDirectory } from './StaffDirectory'
import { ShiftScheduler } from './ShiftScheduler'
import { AttendanceView } from './AttendanceView'
import { PerformanceDashboard } from './PerformanceDashboard'

type Tab = 'staff' | 'schedule' | 'attendance' | 'performance'

interface Props {
  tab?: { params?: Record<string, unknown> }
}

export function HRView({ tab: _tab }: Props) {
  const [activeTab, setActiveTab] = useState<Tab>('staff')

  const tabs: { id: Tab; label: string; icon: React.ElementType }[] = [
    { id: 'staff', label: 'Hồ sơ nhân viên', icon: Users },
    { id: 'schedule', label: 'Xếp ca làm việc', icon: CalendarDays },
    { id: 'attendance', label: 'Chấm công & Phép', icon: Clock },
    { id: 'performance', label: 'Hiệu suất & Lương', icon: BarChart2 },
  ]

  return (
    <div className="h-full flex flex-col">
      <div className="bg-white border-b px-4 py-2 flex items-center gap-2">
        <Users className="h-4 w-4 text-slate-500" />
        <span className="text-sm font-semibold text-slate-700">Quản lý Nhân sự</span>
      </div>

      <div className="bg-white border-b flex items-center gap-0 px-3 pt-2">
        {tabs.map((t) => (
          <button
            key={t.id}
            onClick={() => setActiveTab(t.id)}
            className={[
              'flex items-center gap-1.5 px-4 py-1.5 text-xs font-medium rounded-t border border-b-0 mr-0.5 transition-colors',
              activeTab === t.id
                ? 'bg-blue-50 border-blue-300 text-blue-700'
                : 'bg-slate-100 border-slate-200 text-slate-500 hover:bg-white hover:text-slate-700',
            ].join(' ')}
          >
            <t.icon className="h-3.5 w-3.5" />
            {t.label}
          </button>
        ))}
      </div>

      <div className="flex-1 overflow-hidden">
        {activeTab === 'staff' && <StaffDirectory />}
        {activeTab === 'schedule' && <ShiftScheduler />}
        {activeTab === 'attendance' && <AttendanceView />}
        {activeTab === 'performance' && <PerformanceDashboard />}
      </div>
    </div>
  )
}
