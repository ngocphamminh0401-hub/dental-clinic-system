'use client'

import { TrendingUp, TrendingDown, AlertTriangle, Users, CalendarDays, CircleDollarSign, Activity } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { ScrollArea } from '@/components/ui/scroll-area'
import type { WorkspaceTab } from '@/types'

// ─── Mock data ──────────────────────────────────────────────────────────────
const STATS = [
  {
    title: 'Bệnh nhân hôm nay',
    value: '24',
    sub: '+3 so với hôm qua',
    trend: 'up' as const,
    Icon: Users,
    color: 'text-blue-600',
    bg: 'bg-blue-50',
  },
  {
    title: 'Lịch hẹn hôm nay',
    value: '18',
    sub: '6 ca đang chờ',
    trend: 'neutral' as const,
    Icon: CalendarDays,
    color: 'text-purple-600',
    bg: 'bg-purple-50',
  },
  {
    title: 'Doanh thu hôm nay',
    value: '4.250.000₫',
    sub: '+12% so hôm qua',
    trend: 'up' as const,
    Icon: CircleDollarSign,
    color: 'text-emerald-600',
    bg: 'bg-emerald-50',
  },
  {
    title: 'Tồn kho cần nhập',
    value: '3 mục',
    sub: 'Cần xử lý ngay',
    trend: 'down' as const,
    Icon: Activity,
    color: 'text-orange-600',
    bg: 'bg-orange-50',
  },
]

const APPOINTMENTS = [
  { time: '08:30', patient: 'Nguyễn Thị Lan', service: 'Tẩy trắng răng', doctor: 'BS. Minh', status: 'confirmed' },
  { time: '09:00', patient: 'Trần Văn Hùng', service: 'Nhổ răng khôn', doctor: 'BS. Hoa', status: 'in_progress' },
  { time: '09:30', patient: 'Lê Thị Mai', service: 'Trám răng', doctor: 'BS. Minh', status: 'waiting' },
  { time: '10:00', patient: 'Phạm Quốc Bảo', service: 'Kiểm tra định kỳ', doctor: 'BS. Long', status: 'waiting' },
  { time: '10:30', patient: 'Hoàng Văn Nam', service: 'Chỉnh nha tháo lắp', doctor: 'BS. Hoa', status: 'confirmed' },
  { time: '11:00', patient: 'Vũ Thị Hoa', service: 'Bọc răng sứ', doctor: 'BS. Long', status: 'confirmed' },
  { time: '14:00', patient: 'Đặng Minh Tuấn', service: 'Tái khám chỉnh nha', doctor: 'BS. Minh', status: 'confirmed' },
  { time: '14:30', patient: 'Bùi Thị Thu', service: 'Lấy cao răng', doctor: 'BS. Hoa', status: 'waiting' },
] as const

const STATUS_STYLE = {
  confirmed: { label: 'Đã xác nhận', cls: 'bg-green-100 text-green-700' },
  in_progress: { label: 'Đang khám', cls: 'bg-blue-100 text-blue-700' },
  waiting: { label: 'Đang chờ', cls: 'bg-yellow-100 text-yellow-700' },
  done: { label: 'Hoàn tất', cls: 'bg-gray-100 text-gray-500' },
}

// ─── Component ──────────────────────────────────────────────────────────────
export function DashboardView({ tab: _tab }: { tab: WorkspaceTab }) {
  return (
    <ScrollArea className="h-full">
      <div className="p-4 max-w-7xl mx-auto space-y-4">

        {/* Header */}
        <div>
          <h1 className="text-base font-semibold text-slate-800">Bảng điều khiển</h1>
          <p className="text-xs text-slate-500 mt-0.5">Tổng quan hoạt động — Chủ nhật, 25/05/2026</p>
        </div>

        {/* Stat cards */}
        <div className="grid grid-cols-2 xl:grid-cols-4 gap-3">
          {STATS.map(({ title, value, sub, trend, Icon, color, bg }) => (
            <Card key={title} className="border shadow-sm">
              <CardContent className="p-4">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-[11px] text-slate-500 leading-none">{title}</p>
                    <p className="text-[22px] font-bold text-slate-800 mt-1 leading-none">{value}</p>
                    <div className="flex items-center gap-1 mt-1.5">
                      {trend === 'up' && <TrendingUp className="h-3 w-3 text-emerald-500 shrink-0" />}
                      {trend === 'down' && <TrendingDown className="h-3 w-3 text-red-500 shrink-0" />}
                      {trend === 'neutral' && <AlertTriangle className="h-3 w-3 text-yellow-500 shrink-0" />}
                      <span className="text-[11px] text-slate-400">{sub}</span>
                    </div>
                  </div>
                  <div className={`h-10 w-10 rounded-xl ${bg} flex items-center justify-center shrink-0`}>
                    <Icon className={`h-5 w-5 ${color}`} />
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Main content row */}
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">

          {/* Appointments table */}
          <Card className="xl:col-span-2 border shadow-sm">
            <CardHeader className="px-4 pt-4 pb-2">
              <CardTitle className="text-sm font-semibold text-slate-700 flex items-center justify-between">
                Lịch hẹn hôm nay
                <Badge variant="outline" className="text-[10px] font-normal">18 ca</Badge>
              </CardTitle>
            </CardHeader>
            <CardContent className="px-4 pb-4">
              <div className="divide-y divide-slate-50">
                {APPOINTMENTS.map((a, i) => (
                  <div
                    key={i}
                    className="flex items-center gap-3 py-1.5 px-2 -mx-2 rounded-md hover:bg-slate-50 cursor-pointer"
                  >
                    <span className="font-mono text-[11px] text-slate-400 w-9 shrink-0">{a.time}</span>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-medium text-slate-700 truncate">{a.patient}</p>
                      <p className="text-[11px] text-slate-400 truncate">{a.service}</p>
                    </div>
                    <span className="text-[11px] text-slate-500 hidden sm:block shrink-0">{a.doctor}</span>
                    <span className={`text-[10px] px-2 py-0.5 rounded-full shrink-0 font-medium ${STATUS_STYLE[a.status as keyof typeof STATUS_STYLE].cls}`}>
                      {STATUS_STYLE[a.status as keyof typeof STATUS_STYLE].label}
                    </span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Alerts column */}
          <div className="space-y-3">
            <AlertCard
              color="orange"
              title="⚠ Tồn kho sắp hết"
              items={['Amoxicillin 500mg — còn 12 hộp', 'Bông gạc vô trùng — còn 5 túi', 'Găng tay cỡ S — còn 2 hộp']}
            />
            <AlertCard
              color="red"
              title="⚠ Sắp hết hạn sử dụng"
              items={['Lidocaine 2% — HSD: 15/06/2026', 'NaOCl 5.25% — HSD: 20/06/2026']}
            />
            <AlertCard
              color="blue"
              title="📋 Tái khám hôm nay"
              items={['Nguyễn Thị Lan — 14:00', 'Trần Minh Tâm — 15:30', 'Lê Hoàng Phúc — 16:00']}
            />
          </div>
        </div>
      </div>
    </ScrollArea>
  )
}

// ─── AlertCard ────────────────────────────────────────────────────────────────
function AlertCard({ color, title, items }: { color: string; title: string; items: string[] }) {
  const borderMap: Record<string, string> = {
    orange: 'border-l-orange-400',
    red: 'border-l-red-400',
    blue: 'border-l-blue-400',
  }
  const titleMap: Record<string, string> = {
    orange: 'text-orange-700',
    red: 'text-red-700',
    blue: 'text-blue-700',
  }

  return (
    <Card className={`border shadow-sm border-l-4 ${borderMap[color]}`}>
      <CardHeader className="px-4 pt-3 pb-1">
        <CardTitle className={`text-[11px] font-semibold ${titleMap[color]}`}>{title}</CardTitle>
      </CardHeader>
      <CardContent className="px-4 pb-3">
        <ul className="space-y-1">
          {items.map((item) => (
            <li key={item} className="text-[11px] text-slate-600">• {item}</li>
          ))}
        </ul>
      </CardContent>
    </Card>
  )
}
