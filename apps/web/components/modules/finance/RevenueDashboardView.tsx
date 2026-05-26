'use client'

import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Loader2, TrendingUp, Wallet, AlertCircle, FileText } from 'lucide-react'
import { financeApi } from '@/lib/api'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'

const fmt = (n: number) =>
  new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(n)

const PHUONG_THUC_LABELS: Record<string, string> = {
  TienMat: 'Tiền mặt',
  ChuyenKhoan: 'Chuyển khoản',
  The: 'Thẻ',
  Khac: 'Khác',
}

const CHART_COLORS = [
  '#f59e0b', '#3b82f6', '#10b981', '#ef4444',
  '#8b5cf6', '#ec4899', '#06b6d4', '#84cc16',
]

// ─── Simple inline SVG bar chart ─────────────────────────────────────────────

function BarChart({
  data,
  height = 180,
}: {
  data: { label: string; value: number }[]
  height?: number
}) {
  if (!data.length) return <p className="text-xs text-slate-400 text-center py-8">Không có dữ liệu</p>

  const maxVal = Math.max(...data.map((d) => d.value), 1)
  const barW = Math.max(24, Math.min(48, Math.floor(520 / data.length) - 8))
  const gap = 8
  const chartW = data.length * (barW + gap) - gap
  const padL = 60
  const padB = 40
  const padT = 10
  const svgH = height + padB + padT
  const svgW = chartW + padL + 20

  const yTicks = 4
  return (
    <svg viewBox={`0 0 ${svgW} ${svgH}`} className="w-full" style={{ maxHeight: svgH }}>
      {/* Y-axis grid + labels */}
      {Array.from({ length: yTicks + 1 }).map((_, i) => {
        const ratio = i / yTicks
        const y = padT + height - ratio * height
        const tickVal = maxVal * ratio
        return (
          <g key={i}>
            <line x1={padL} x2={svgW - 10} y1={y} y2={y} stroke="#e2e8f0" strokeWidth={1} />
            <text
              x={padL - 6}
              y={y + 4}
              textAnchor="end"
              fontSize={9}
              fill="#94a3b8"
            >
              {tickVal >= 1_000_000
                ? `${(tickVal / 1_000_000).toFixed(0)}tr`
                : tickVal >= 1_000
                  ? `${(tickVal / 1_000).toFixed(0)}k`
                  : tickVal.toFixed(0)}
            </text>
          </g>
        )
      })}

      {/* Bars */}
      {data.map((d, i) => {
        const bh = (d.value / maxVal) * height
        const x = padL + i * (barW + gap)
        const y = padT + height - bh

        return (
          <g key={i}>
            <rect x={x} y={y} width={barW} height={bh} rx={3} fill="#f59e0b" opacity={0.85} />
            {/* x-axis label */}
            <text
              x={x + barW / 2}
              y={padT + height + 14}
              textAnchor="middle"
              fontSize={8}
              fill="#64748b"
            >
              {d.label.length > 7 ? d.label.slice(5) : d.label}
            </text>
          </g>
        )
      })}
    </svg>
  )
}

// ─── Simple inline SVG donut chart ───────────────────────────────────────────

function DonutChart({ data }: { data: { label: string; value: number; color: string }[] }) {
  if (!data.length || data.every((d) => d.value === 0))
    return <p className="text-xs text-slate-400 text-center py-8">Không có dữ liệu</p>

  const total = data.reduce((s, d) => s + d.value, 0)
  const r = 60
  const cx = 80
  const cy = 80
  const strokeW = 28

  let cumulativeAngle = -Math.PI / 2
  const arcs = data
    .filter((d) => d.value > 0)
    .map((d) => {
      const angle = (d.value / total) * 2 * Math.PI
      const x1 = cx + r * Math.cos(cumulativeAngle)
      const y1 = cy + r * Math.sin(cumulativeAngle)
      cumulativeAngle += angle
      const x2 = cx + r * Math.cos(cumulativeAngle)
      const y2 = cy + r * Math.sin(cumulativeAngle)
      const largeArc = angle > Math.PI ? 1 : 0
      return { ...d, x1, y1, x2, y2, largeArc, angle }
    })

  return (
    <div className="flex items-center gap-6">
      <svg viewBox="0 0 160 160" className="w-36 shrink-0">
        {arcs.map((arc, i) => (
          <path
            key={i}
            d={`M ${arc.x1} ${arc.y1} A ${r} ${r} 0 ${arc.largeArc} 1 ${arc.x2} ${arc.y2}`}
            fill="none"
            stroke={arc.color}
            strokeWidth={strokeW}
            opacity={0.85}
          />
        ))}
        <text x={cx} y={cy - 6} textAnchor="middle" fontSize={8} fill="#94a3b8">
          Tổng
        </text>
        <text x={cx} y={cy + 8} textAnchor="middle" fontSize={9} fontWeight="bold" fill="#334155">
          {total >= 1_000_000
            ? `${(total / 1_000_000).toFixed(1)}tr`
            : `${(total / 1_000).toFixed(0)}k`}
        </text>
      </svg>
      <div className="space-y-1.5 flex-1">
        {data
          .filter((d) => d.value > 0)
          .map((d, i) => (
            <div key={i} className="flex items-center gap-2 text-xs">
              <span
                className="h-2.5 w-2.5 rounded-full shrink-0"
                style={{ backgroundColor: d.color }}
              />
              <span className="flex-1 text-slate-600 truncate">{d.label}</span>
              <span className="font-semibold text-slate-800">{fmt(d.value)}</span>
              <span className="text-slate-400 w-10 text-right">
                {((d.value / (total || 1)) * 100).toFixed(0)}%
              </span>
            </div>
          ))}
      </div>
    </div>
  )
}

// ─── Main Revenue Dashboard ───────────────────────────────────────────────────

export function RevenueDashboardView() {
  const now = new Date()
  const firstOfMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-01`
  const today = now.toISOString().split('T')[0]

  const [tuNgay, setTuNgay] = useState(firstOfMonth)
  const [denNgay, setDenNgay] = useState(today)
  const [theo, setTheo] = useState<string>('ngay')
  const [piePivot, setPiePivot] = useState<'phuongThuc' | 'nhanVien'>('phuongThuc')

  // Applied filters (only update on "Áp dụng" click)
  const [appliedFilters, setAppliedFilters] = useState({ tuNgay, denNgay, theo })

  const { data, isLoading, error } = useQuery({
    queryKey: ['revenue-report', appliedFilters],
    queryFn: () => financeApi.getRevenueReport(appliedFilters),
  })

  const apply = () => setAppliedFilters({ tuNgay, denNgay, theo })

  const barData = (data?.byPeriod ?? []).map((b) => ({ label: b.period, value: b.doanhThu }))

  const pieData =
    piePivot === 'phuongThuc'
      ? (data?.byPhuongThuc ?? []).map((b, i) => ({
          label: PHUONG_THUC_LABELS[b.phuongThuc] ?? b.phuongThuc,
          value: b.soTien,
          color: CHART_COLORS[i % CHART_COLORS.length],
        }))
      : (data?.byNhanVien ?? []).map((b, i) => ({
          label: b.hoTen,
          value: b.soTien,
          color: CHART_COLORS[i % CHART_COLORS.length],
        }))

  return (
    <div className="h-full flex flex-col overflow-hidden">
      {/* Filter bar */}
      <div className="p-3 border-b bg-white flex items-end gap-3 flex-wrap">
        <TrendingUp className="h-4 w-4 text-amber-600 mb-0.5 shrink-0" />
        <span className="text-sm font-semibold text-slate-700 mb-0.5 shrink-0">Báo cáo Doanh thu</span>
        <div className="ml-2 flex items-end gap-2 flex-wrap">
          <div className="space-y-0.5">
            <Label className="text-[10px] text-slate-500">Từ ngày</Label>
            <Input
              type="date"
              value={tuNgay}
              onChange={(e) => setTuNgay(e.target.value)}
              className="h-7 text-xs w-36"
            />
          </div>
          <div className="space-y-0.5">
            <Label className="text-[10px] text-slate-500">Đến ngày</Label>
            <Input
              type="date"
              value={denNgay}
              onChange={(e) => setDenNgay(e.target.value)}
              className="h-7 text-xs w-36"
            />
          </div>
          <div className="space-y-0.5">
            <Label className="text-[10px] text-slate-500">Nhóm theo</Label>
            <Select value={theo} onValueChange={setTheo}>
              <SelectTrigger className="h-7 text-xs w-32">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ngay" className="text-xs">Theo ngày</SelectItem>
                <SelectItem value="thang" className="text-xs">Theo tháng</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <Button size="sm" onClick={apply} className="h-7 text-xs">
            Áp dụng
          </Button>
        </div>
      </div>

      {/* Content */}
      {isLoading ? (
        <div className="flex-1 flex items-center justify-center text-slate-400">
          <Loader2 className="h-6 w-6 animate-spin mr-2" />
          <span className="text-sm">Đang tải...</span>
        </div>
      ) : error ? (
        <div className="m-4 p-3 rounded-md bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2">
          <AlertCircle className="h-4 w-4 shrink-0" />
          {(error as Error).message}
        </div>
      ) : data ? (
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {/* Summary cards */}
          <div className="grid grid-cols-4 gap-3">
            {[
              {
                label: 'Tổng hóa đơn',
                value: `${data.tongHoaDon}`,
                icon: FileText,
                color: 'text-slate-600',
                bg: 'bg-slate-50 border-slate-200',
              },
              {
                label: 'Doanh thu đã thu',
                value: fmt(data.tongDoanhThu),
                icon: Wallet,
                color: 'text-green-700',
                bg: 'bg-green-50 border-green-200',
              },
              {
                label: 'Thành tiền thực',
                value: fmt(data.tongThanhTienThuc),
                icon: TrendingUp,
                color: 'text-amber-700',
                bg: 'bg-amber-50 border-amber-200',
              },
              {
                label: 'Tổng còn nợ',
                value: fmt(data.tongConNo),
                icon: AlertCircle,
                color: 'text-red-700',
                bg: 'bg-red-50 border-red-200',
              },
            ].map((card) => (
              <div key={card.label} className={`rounded-lg border p-3 ${card.bg}`}>
                <div className="flex items-center gap-2 mb-1">
                  <card.icon className={`h-3.5 w-3.5 ${card.color}`} />
                  <span className="text-[10px] text-slate-500 uppercase tracking-wide font-medium">
                    {card.label}
                  </span>
                </div>
                <p className={`text-lg font-bold ${card.color} truncate`}>{card.value}</p>
              </div>
            ))}
          </div>

          {/* Bar chart */}
          <div className="bg-white rounded-lg border p-4">
            <p className="text-xs font-semibold text-slate-600 mb-3">
              Doanh thu {theo === 'ngay' ? 'theo ngày' : 'theo tháng'}
            </p>
            {barData.length > 0 ? (
              <BarChart data={barData} />
            ) : (
              <p className="text-xs text-slate-400 text-center py-6">Không có dữ liệu</p>
            )}
          </div>

          {/* Pie chart + pivot */}
          <div className="bg-white rounded-lg border p-4">
            <div className="flex items-center justify-between mb-3">
              <p className="text-xs font-semibold text-slate-600">
                Tỷ trọng doanh thu
              </p>
              <Select value={piePivot} onValueChange={(v) => setPiePivot(v as typeof piePivot)}>
                <SelectTrigger className="h-6 text-[11px] w-36">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="phuongThuc" className="text-xs">Theo phương thức</SelectItem>
                  <SelectItem value="nhanVien" className="text-xs">Theo bác sĩ</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <DonutChart data={pieData} />
          </div>

          {/* Staff table */}
          {data.byNhanVien.length > 0 && (
            <div className="bg-white rounded-lg border p-4">
              <p className="text-xs font-semibold text-slate-600 mb-3">Doanh thu theo nhân viên</p>
              <table className="w-full text-xs">
                <thead>
                  <tr className="text-slate-500 border-b">
                    <th className="text-left pb-1.5 font-medium">Nhân viên</th>
                    <th className="text-right pb-1.5 font-medium">Doanh thu đã thu</th>
                    <th className="text-right pb-1.5 font-medium">Tỷ lệ</th>
                  </tr>
                </thead>
                <tbody>
                  {data.byNhanVien.map((nv) => (
                    <tr key={nv.maNV} className="border-b border-slate-50">
                      <td className="py-1.5">
                        <p className="font-medium text-slate-800">{nv.hoTen}</p>
                        <p className="text-slate-400 font-mono">{nv.maNV}</p>
                      </td>
                      <td className="text-right py-1.5 font-semibold text-amber-700">
                        {fmt(nv.soTien)}
                      </td>
                      <td className="text-right py-1.5 text-slate-500">
                        {data.tongDoanhThu > 0
                          ? `${((nv.soTien / data.tongDoanhThu) * 100).toFixed(1)}%`
                          : '—'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      ) : null}
    </div>
  )
}
