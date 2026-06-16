'use client'

import { useMemo, useState } from 'react'
import { Clock, User, Stethoscope, Calendar, Search, AlertCircle, Loader2 } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { ScrollArea } from '@/components/ui/scroll-area'
import { cn } from '@/lib/utils'
import type { AppointmentItem, TrangThaiLichHen } from '@/types/appointment'

// ─── Constants ────────────────────────────────────────────────────────────────

const STATUS_CONFIG: Record<TrangThaiLichHen, { label: string; chip: string; bar: string }> = {
  CHO_KHAM:  { label: 'Chờ khám',  chip: 'bg-amber-100 text-amber-700 border-amber-200',  bar: 'bg-amber-400' },
  DANG_KHAM: { label: 'Đang khám', chip: 'bg-blue-100  text-blue-700  border-blue-200',   bar: 'bg-blue-500'  },
  HOAN_TAT:  { label: 'Hoàn tất',  chip: 'bg-green-100 text-green-700 border-green-200',  bar: 'bg-green-500' },
  VANG_MAT:  { label: 'Vắng mặt', chip: 'bg-slate-100 text-slate-500 border-slate-200', bar: 'bg-slate-400' },
}

function formatTime(iso: string) {
  return new Date(iso).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit', hour12: false })
}

// ─── AppointmentRow ──────────────────────────────────────────────────────────

function AppointmentRow({ appt, onClick }: { appt: AppointmentItem; onClick?: () => void }) {
  const s = STATUS_CONFIG[appt.trangThai]
  const end = new Date(new Date(appt.ngayGio).getTime() + appt.thoiGianDuKien * 60_000)

  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        'w-full flex items-stretch rounded-lg overflow-hidden border',
        'border-slate-100 hover:border-slate-300 hover:shadow-sm',
        'bg-white transition-all text-left group',
        appt.trangThai === 'DANG_KHAM' && 'ring-1 ring-blue-300 border-blue-200',
      )}
    >
      <div className={cn('w-1 shrink-0', s.bar)} />

      <div className="flex-1 px-2.5 py-2 min-w-0 space-y-1">
        {/* Time row */}
        <div className="flex items-center justify-between gap-1">
          <span className="flex items-center gap-1 text-[11px] font-mono text-slate-500">
            <Clock className="w-3 h-3 shrink-0" />
            {formatTime(appt.ngayGio)}–{formatTime(end.toISOString())}
          </span>
          <span className={cn('shrink-0 px-1.5 py-px rounded-full text-[10px] font-semibold border', s.chip)}>
            {s.label}
          </span>
        </div>

        {/* Patient */}
        <div className="flex items-center gap-1 text-xs font-semibold text-slate-700 truncate">
          <User className="w-3 h-3 text-slate-400 shrink-0" />
          <span className="truncate">{appt.benhNhan?.hoTen ?? appt.maBN}</span>
        </div>

        {/* Doctor + service */}
        <div className="flex items-center gap-1 text-[11px] text-slate-400 truncate">
          <Stethoscope className="w-3 h-3 shrink-0" />
          <span className="truncate">
            {appt.nhanVien?.hoTen ?? appt.maNV}
            {appt.loaiDichVu && <> · <span className="text-slate-500">{appt.loaiDichVu}</span></>}
          </span>
        </div>
      </div>
    </button>
  )
}

// ─── TodayAppointmentsPanel ──────────────────────────────────────────────────

interface TodayAppointmentsPanelProps {
  appointments: AppointmentItem[]
  isLoading?: boolean
  onClickAppointment?: (appt: AppointmentItem) => void
}

export function TodayAppointmentsPanel({
  appointments,
  isLoading,
  onClickAppointment,
}: TodayAppointmentsPanelProps) {
  const [search, setSearch] = useState('')

  // Filter: today only, then by search term
  const todayAppts = useMemo(() => {
    const start = new Date(); start.setHours(0, 0, 0, 0)
    const end = new Date(); end.setHours(23, 59, 59, 999)

    return appointments
      .filter((a) => {
        const t = new Date(a.ngayGio)
        return t >= start && t <= end
      })
      .sort((a, b) => new Date(a.ngayGio).getTime() - new Date(b.ngayGio).getTime())
  }, [appointments])

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    if (!q) return todayAppts
    return todayAppts.filter(
      (a) =>
        (a.benhNhan?.hoTen ?? '').toLowerCase().includes(q) ||
        (a.nhanVien?.hoTen ?? '').toLowerCase().includes(q) ||
        (a.loaiDichVu ?? '').toLowerCase().includes(q) ||
        formatTime(a.ngayGio).includes(q),
    )
  }, [todayAppts, search])

  const counts = useMemo(() => {
    const base = { CHO_KHAM: 0, DANG_KHAM: 0, HOAN_TAT: 0, VANG_MAT: 0 }
    return todayAppts.reduce((acc, a) => { acc[a.trangThai]++; return acc }, base)
  }, [todayAppts])

  const today = new Date().toLocaleDateString('vi-VN', { weekday: 'long', day: '2-digit', month: '2-digit' })

  return (
    <div className="flex flex-col h-full bg-white border-r border-slate-200">

      {/* ── Header ─────────────────────────────────────────────────────── */}
      <div className="shrink-0 px-3 pt-3 pb-2 border-b border-slate-100 space-y-2.5">
        <div className="flex items-center gap-1.5">
          <Calendar className="w-3.5 h-3.5 text-blue-500 shrink-0" />
          <div className="flex-1 min-w-0">
            <p className="text-xs font-bold text-slate-700 leading-tight">Lịch hẹn hôm nay</p>
            <p className="text-[10px] text-slate-400 capitalize">{today}</p>
          </div>
          <span className="shrink-0 text-[11px] font-bold text-white bg-blue-500 px-2 py-0.5 rounded-full">
            {todayAppts.length}
          </span>
        </div>

        {/* Stats grid */}
        <div className="grid grid-cols-2 gap-1">
          {([
            ['CHO_KHAM',  counts.CHO_KHAM,  'bg-amber-50 border-amber-100', 'text-amber-600', 'text-amber-500'],
            ['DANG_KHAM', counts.DANG_KHAM, 'bg-blue-50  border-blue-100',  'text-blue-600',  'text-blue-500'],
            ['HOAN_TAT',  counts.HOAN_TAT,  'bg-green-50 border-green-100', 'text-green-600', 'text-green-500'],
            ['VANG_MAT',  counts.VANG_MAT,  'bg-slate-50 border-slate-200', 'text-slate-600', 'text-slate-400'],
          ] as const).map(([key, count, bg, numCls, lblCls]) => (
            <div key={key} className={cn('rounded-lg border px-2 py-1.5 text-center', bg)}>
              <div className={cn('text-lg font-bold leading-none', numCls)}>{count}</div>
              <div className={cn('text-[9px] font-medium mt-0.5 leading-tight', lblCls)}>
                {STATUS_CONFIG[key].label}
              </div>
            </div>
          ))}
        </div>

        {/* Search */}
        <div className="relative">
          <Search className="absolute left-2 top-1/2 -translate-y-1/2 w-3 h-3 text-slate-400 pointer-events-none" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Tìm bệnh nhân, bác sĩ..."
            className="pl-7 h-7 text-[11px] bg-slate-50"
          />
        </div>
      </div>

      {/* ── List ───────────────────────────────────────────────────────── */}
      <ScrollArea className="flex-1">
        {isLoading ? (
          <div className="flex items-center justify-center h-24 gap-2 text-slate-400">
            <Loader2 className="w-4 h-4 animate-spin" />
            <span className="text-xs">Đang tải...</span>
          </div>
        ) : filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-32 gap-2 text-center px-3">
            <AlertCircle className="w-7 h-7 text-slate-200" />
            <p className="text-xs text-slate-400">
              {search ? 'Không tìm thấy kết quả' : 'Không có lịch hẹn hôm nay'}
            </p>
          </div>
        ) : (
          <div className="p-2 space-y-1.5">
            {filtered.map((appt) => (
              <AppointmentRow
                key={appt.maLH}
                appt={appt}
                onClick={() => onClickAppointment?.(appt)}
              />
            ))}
          </div>
        )}
      </ScrollArea>
    </div>
  )
}
