'use client'

import { useState, useCallback } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { addDays, format, getDay, startOfWeek, isSameDay } from 'date-fns'
import { ChevronLeft, ChevronRight, Loader2, X, CalendarDays } from 'lucide-react'
import { hrApi } from '@/lib/api'
import type { CaLamViec, ScheduleItem } from '@/types/hr'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

const CA_CONFIG: Record<CaLamViec, { label: string; time: string; color: string; bg: string }> = {
  SANG: { label: 'Sáng', time: '07:30–12:00', color: 'text-blue-700', bg: 'bg-blue-100 border-blue-200' },
  CHIEU: { label: 'Chiều', time: '13:00–17:30', color: 'text-amber-700', bg: 'bg-amber-100 border-amber-200' },
  TOI: { label: 'Tối', time: '17:30–21:00', color: 'text-purple-700', bg: 'bg-purple-100 border-purple-200' },
  FULL_DAY: { label: 'Cả ngày', time: '07:30–17:30', color: 'text-green-700', bg: 'bg-green-100 border-green-200' },
}

const DAY_NAMES = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7']

export function ShiftScheduler() {
  const qc = useQueryClient()

  const [weekStart, setWeekStart] = useState(() =>
    startOfWeek(new Date(), { weekStartsOn: 1 }),
  )
  const weekEnd = addDays(weekStart, 6)

  const tuNgay = format(weekStart, 'yyyy-MM-dd')
  const denNgay = format(weekEnd, 'yyyy-MM-dd')

  const { data: employees, isLoading: empLoading } = useQuery({
    queryKey: ['hr-employees-all'],
    queryFn: () => hrApi.listEmployees({ page: 1 }),
    staleTime: 60_000,
  })

  const { data: schedules, isLoading: schLoading } = useQuery({
    queryKey: ['hr-schedules', tuNgay, denNgay],
    queryFn: () => hrApi.getSchedules({ tuNgay, denNgay }),
  })

  const createMutation = useMutation({
    mutationFn: (payload: { maNV: string; ngayLamViec: string; caLamViec: CaLamViec }) =>
      hrApi.bulkCreateSchedules({ schedules: [payload] }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['hr-schedules', tuNgay, denNgay] }),
  })

  const deleteMutation = useMutation({
    mutationFn: (maLich: string) => hrApi.deleteSchedule(maLich),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['hr-schedules', tuNgay, denNgay] }),
  })

  const daysOfWeek = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i))
  const today = new Date()

  // Find schedule for a specific employee+day
  const getSchedule = useCallback(
    (maNV: string, day: Date): ScheduleItem | undefined =>
      schedules?.find((s) => s.maNV === maNV && isSameDay(new Date(s.ngayLamViec), day)),
    [schedules],
  )

  // HTML5 Drag-and-drop handlers
  const handleDragStart = (e: React.DragEvent, source: 'palette' | 'cell', ca: CaLamViec, maLich?: string) => {
    e.dataTransfer.effectAllowed = 'move'
    e.dataTransfer.setData('source', source)
    e.dataTransfer.setData('caLamViec', ca)
    if (maLich) e.dataTransfer.setData('maLich', maLich)
  }

  const handleDrop = async (e: React.DragEvent, maNV: string, day: Date) => {
    e.preventDefault()
    const source = e.dataTransfer.getData('source')
    const caLamViec = e.dataTransfer.getData('caLamViec') as CaLamViec
    const maLich = e.dataTransfer.getData('maLich')
    const ngayLamViec = format(day, 'yyyy-MM-dd')

    // Delete the source shift if moving from another cell
    if (source === 'cell' && maLich) {
      await deleteMutation.mutateAsync(maLich)
    }
    createMutation.mutate({ maNV, ngayLamViec, caLamViec })
  }

  const isLoading = empLoading || schLoading

  return (
    <div className="h-full flex flex-col">
      {/* Toolbar */}
      <div className="bg-white border-b px-3 py-2 flex items-center gap-3">
        <div className="flex items-center gap-1">
          <Button size="sm" variant="outline" className="h-6 px-1.5" onClick={() => setWeekStart((d) => addDays(d, -7))}>
            <ChevronLeft className="h-3.5 w-3.5" />
          </Button>
          <span className="text-xs font-medium text-slate-700 px-2">
            {format(weekStart, 'dd/MM')} — {format(weekEnd, 'dd/MM/yyyy')}
          </span>
          <Button size="sm" variant="outline" className="h-6 px-1.5" onClick={() => setWeekStart((d) => addDays(d, 7))}>
            <ChevronRight className="h-3.5 w-3.5" />
          </Button>
          <Button size="sm" variant="ghost" className="h-6 px-2 text-xs ml-1"
            onClick={() => setWeekStart(startOfWeek(new Date(), { weekStartsOn: 1 }))}>
            Tuần này
          </Button>
        </div>

        {/* Shift palette — drag source */}
        <div className="flex items-center gap-1.5 ml-auto">
          <span className="text-[10px] text-slate-400">Kéo để xếp ca:</span>
          {(Object.keys(CA_CONFIG) as CaLamViec[]).map((ca) => {
            const cfg = CA_CONFIG[ca]
            return (
              <div
                key={ca}
                draggable
                onDragStart={(e) => handleDragStart(e, 'palette', ca)}
                className={cn(
                  'flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-medium border cursor-grab active:cursor-grabbing select-none',
                  cfg.bg, cfg.color,
                )}
              >
                {cfg.label}
              </div>
            )
          })}
        </div>
      </div>

      {/* Grid */}
      <div className="flex-1 overflow-auto">
        {isLoading ? (
          <div className="flex items-center justify-center h-32 text-slate-400">
            <Loader2 className="h-5 w-5 animate-spin mr-2" /><span className="text-sm">Đang tải...</span>
          </div>
        ) : !employees?.items.length ? (
          <div className="flex flex-col items-center justify-center h-32 text-slate-400 gap-2">
            <CalendarDays className="h-8 w-8 opacity-20" /><p className="text-sm">Không có nhân viên</p>
          </div>
        ) : (
          <table className="w-full text-xs border-collapse min-w-max">
            <thead className="sticky top-0 z-10 bg-white">
              <tr>
                <th className="text-left px-3 py-2.5 font-semibold text-slate-600 border-b border-r w-40 bg-slate-50">
                  Nhân viên
                </th>
                {daysOfWeek.map((day) => {
                  const isToday = isSameDay(day, today)
                  return (
                    <th
                      key={day.toISOString()}
                      className={cn(
                        'text-center px-2 py-2.5 font-semibold border-b border-r w-28',
                        isToday ? 'bg-blue-50 text-blue-700' : 'bg-slate-50 text-slate-600',
                      )}
                    >
                      <div>{DAY_NAMES[getDay(day)]}</div>
                      <div className={cn('text-[10px] font-normal', isToday ? 'text-blue-500' : 'text-slate-400')}>
                        {format(day, 'dd/MM')}
                      </div>
                    </th>
                  )
                })}
              </tr>
            </thead>
            <tbody>
              {employees.items.map((nv) => (
                <tr key={nv.maNV} className="hover:bg-slate-50/50">
                  <td className="px-3 py-2 border-b border-r bg-white">
                    <div className="font-medium text-slate-800 truncate max-w-[150px]">{nv.hoTen}</div>
                    <div className="text-[10px] text-slate-400">{nv.chucVu}</div>
                  </td>
                  {daysOfWeek.map((day) => {
                    const schedule = getSchedule(nv.maNV, day)
                    const isToday = isSameDay(day, today)
                    const cfg = schedule ? CA_CONFIG[schedule.caLamViec] : null

                    return (
                      <td
                        key={day.toISOString()}
                        className={cn(
                          'border-b border-r p-1.5 align-top transition-colors',
                          isToday && 'bg-blue-50/30',
                        )}
                        onDragOver={(e) => e.preventDefault()}
                        onDrop={(e) => handleDrop(e, nv.maNV, day)}
                      >
                        {schedule && cfg ? (
                          <div
                            draggable
                            onDragStart={(e) => handleDragStart(e, 'cell', schedule.caLamViec, schedule.maLich)}
                            className={cn(
                              'group relative flex flex-col gap-0.5 px-2 py-1 rounded border text-[10px] font-medium cursor-grab active:cursor-grabbing select-none',
                              cfg.bg, cfg.color,
                            )}
                          >
                            <span>{cfg.label}</span>
                            <span className="font-normal opacity-70">{cfg.time}</span>
                            <button
                              onClick={(e) => { e.stopPropagation(); deleteMutation.mutate(schedule.maLich) }}
                              className="absolute top-0.5 right-0.5 opacity-0 group-hover:opacity-100 transition-opacity text-current hover:bg-black/10 rounded"
                            >
                              <X className="h-2.5 w-2.5" />
                            </button>
                          </div>
                        ) : (
                          <div className="h-10 rounded border border-dashed border-slate-200 flex items-center justify-center text-slate-200 text-[10px] hover:border-slate-300 hover:text-slate-300 transition-colors">
                            +
                          </div>
                        )}
                      </td>
                    )
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Legend */}
      <div className="border-t bg-slate-50 px-4 py-1.5 flex items-center gap-4 text-[10px] text-slate-400">
        {(Object.entries(CA_CONFIG) as [CaLamViec, (typeof CA_CONFIG)[CaLamViec]][]).map(([ca, cfg]) => (
          <span key={ca} className="flex items-center gap-1">
            <span className={cn('h-2.5 w-2.5 rounded border', cfg.bg)} />
            {cfg.label} ({cfg.time})
          </span>
        ))}
        <span className="ml-auto">Kéo từ bảng màu → ô trống để xếp ca · Kéo ca có sẵn để di chuyển · Click X để xóa</span>
      </div>
    </div>
  )
}
