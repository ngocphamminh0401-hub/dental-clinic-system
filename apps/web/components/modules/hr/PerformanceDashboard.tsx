'use client'

import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, Legend,
  ResponsiveContainer, CartesianGrid,
} from 'recharts'
import { Loader2, RefreshCw, TrendingUp, Users, Clock } from 'lucide-react'
import { hrApi } from '@/lib/api'
import type { PerformanceData } from '@/types/hr'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'

const fmt = (n: number) =>
  new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(n)

const fmtShort = (n: number) => {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`
  if (n >= 1_000) return `${(n / 1_000).toFixed(0)}K`
  return String(n)
}

// Custom recharts tooltip
function CustomTooltip({ active, payload, label }: {
  active?: boolean
  payload?: { name: string; value: number; fill: string }[]
  label?: string
}) {
  if (!active || !payload?.length) return null
  return (
    <div className="bg-white border border-slate-200 rounded shadow-lg p-2.5 text-xs">
      <p className="font-semibold text-slate-800 mb-1.5">{label}</p>
      {payload.map((p) => (
        <div key={p.name} className="flex items-center gap-2 py-0.5">
          <span className="h-2 w-2 rounded-full shrink-0" style={{ background: p.fill }} />
          <span className="text-slate-600">{p.name}:</span>
          <span className="font-semibold text-slate-800">{fmt(p.value)}</span>
        </div>
      ))}
    </div>
  )
}

export function PerformanceDashboard() {
  const now = new Date()
  const [thang, setThang] = useState(now.getMonth() + 1)
  const [nam, setNam] = useState(now.getFullYear())

  const { data: payroll, isLoading, refetch, isFetching } = useQuery({
    queryKey: ['hr-payroll', thang, nam],
    queryFn: () => hrApi.getPayrollPreview({ thang, nam }),
  })

  // Chart data — only include staff with luongCoBan > 0 or soPhieuKham > 0
  const chartData = payroll
    ?.filter((p) => p.luongCoBan > 0 || p.soPhieuKham > 0 || p.tongDoanhThu > 0)
    .map((p) => ({
      name: p.hoTen.split(' ').slice(-2).join(' '), // Last 2 words of name for brevity
      doanhThu: p.tongDoanhThu,
      hoaHong: p.hoaHong,
      luongDuKien: p.luongDuKien,
    })) ?? []

  // Summary KPIs
  const totalRevenue = payroll?.reduce((s, p) => s + p.tongDoanhThu, 0) ?? 0
  const totalPayroll = payroll?.reduce((s, p) => s + p.luongDuKien, 0) ?? 0
  const totalConsultations = payroll?.reduce((s, p) => s + p.soPhieuKham, 0) ?? 0
  const totalLate = payroll?.reduce((s, p) => s + p.soLanDiMuon, 0) ?? 0

  return (
    <div className="h-full flex flex-col overflow-auto bg-slate-50">
      <div className="p-4 space-y-4">
        {/* Filter bar */}
        <div className="bg-white rounded-lg border shadow-sm px-4 py-3 flex items-center gap-3">
          <TrendingUp className="h-4 w-4 text-blue-500 shrink-0" />
          <span className="text-sm font-semibold text-slate-700">Hiệu suất & Lương tháng</span>
          <select
            value={thang}
            onChange={(e) => setThang(Number(e.target.value))}
            className="h-7 text-xs border border-slate-200 rounded px-2 focus:outline-none ml-auto"
          >
            {Array.from({ length: 12 }, (_, i) => (
              <option key={i + 1} value={i + 1}>Tháng {i + 1}</option>
            ))}
          </select>
          <select
            value={nam}
            onChange={(e) => setNam(Number(e.target.value))}
            className="h-7 text-xs border border-slate-200 rounded px-2 focus:outline-none"
          >
            {[2023, 2024, 2025, 2026].map((y) => <option key={y} value={y}>{y}</option>)}
          </select>
          <Button size="sm" variant="ghost" className="h-7 px-2" onClick={() => refetch()} disabled={isFetching}>
            <RefreshCw className={cn('h-3.5 w-3.5', isFetching && 'animate-spin')} />
          </Button>
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center h-48 text-slate-400">
            <Loader2 className="h-6 w-6 animate-spin mr-2" /><span>Đang tính toán...</span>
          </div>
        ) : (
          <>
            {/* KPI summary */}
            <div className="grid grid-cols-4 gap-3">
              {[
                { label: 'Tổng doanh thu', value: fmt(totalRevenue), icon: TrendingUp, color: 'text-blue-600', bg: 'bg-blue-50' },
                { label: 'Tổng lương dự kiến', value: fmt(totalPayroll), icon: Users, color: 'text-green-600', bg: 'bg-green-50' },
                { label: 'Tổng ca khám', value: String(totalConsultations), icon: Users, color: 'text-slate-600', bg: 'bg-slate-100' },
                { label: 'Tổng đi muộn', value: String(totalLate), icon: Clock, color: totalLate > 0 ? 'text-red-600' : 'text-slate-600', bg: totalLate > 0 ? 'bg-red-50' : 'bg-slate-100' },
              ].map(({ label, value, icon: Icon, color, bg }) => (
                <div key={label} className="bg-white rounded-lg border shadow-sm p-3">
                  <div className={cn('h-7 w-7 rounded-md flex items-center justify-center mb-2', bg)}>
                    <Icon className={cn('h-4 w-4', color)} />
                  </div>
                  <p className="text-xs text-slate-500">{label}</p>
                  <p className={cn('text-sm font-bold mt-0.5', color)}>{value}</p>
                </div>
              ))}
            </div>

            {/* Bar chart */}
            {chartData.length > 0 && (
              <div className="bg-white rounded-lg border shadow-sm p-4">
                <p className="text-xs font-semibold text-slate-700 mb-3">
                  So sánh doanh thu & lương nhân viên — Tháng {thang}/{nam}
                </p>
                <ResponsiveContainer width="100%" height={280}>
                  <BarChart data={chartData} margin={{ top: 5, right: 20, left: 20, bottom: 5 }} barGap={2}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                    <XAxis
                      dataKey="name"
                      tick={{ fontSize: 10, fill: '#64748b' }}
                      axisLine={{ stroke: '#e2e8f0' }}
                      tickLine={false}
                    />
                    <YAxis
                      tickFormatter={fmtShort}
                      tick={{ fontSize: 10, fill: '#64748b' }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip content={<CustomTooltip />} cursor={{ fill: '#f8fafc' }} />
                    <Legend
                      wrapperStyle={{ fontSize: 11, paddingTop: 8 }}
                      iconType="circle"
                      iconSize={8}
                    />
                    <Bar dataKey="doanhThu" name="Doanh thu" fill="#3b82f6" radius={[3, 3, 0, 0]} maxBarSize={40} />
                    <Bar dataKey="hoaHong" name="Hoa hồng" fill="#10b981" radius={[3, 3, 0, 0]} maxBarSize={40} />
                    <Bar dataKey="luongDuKien" name="Lương dự kiến" fill="#f59e0b" radius={[3, 3, 0, 0]} maxBarSize={40} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}

            {/* Payroll table */}
            <div className="bg-white rounded-lg border shadow-sm">
              <div className="px-4 py-3 border-b flex items-center justify-between">
                <p className="text-xs font-semibold text-slate-700">
                  Bảng lương dự kiến — Tháng {thang}/{nam}
                </p>
                <span className="text-[10px] text-slate-400">{payroll?.length ?? 0} nhân viên</span>
              </div>
              <div className="overflow-auto">
                <table className="w-full text-xs">
                  <thead className="sticky top-0 bg-slate-50 border-b">
                    <tr>
                      <th className="text-left px-4 py-2.5 font-semibold text-slate-600">Nhân viên</th>
                      <th className="text-center px-3 py-2.5 font-semibold text-slate-600 w-16">Ca khám</th>
                      <th className="text-right px-3 py-2.5 font-semibold text-slate-600 w-36">Doanh thu mang về</th>
                      <th className="text-center px-3 py-2.5 font-semibold text-slate-600 w-16">HH%</th>
                      <th className="text-right px-3 py-2.5 font-semibold text-slate-600 w-28">Hoa hồng</th>
                      <th className="text-right px-3 py-2.5 font-semibold text-slate-600 w-28">Lương CB</th>
                      <th className="text-center px-3 py-2.5 font-semibold text-slate-600 w-20">Đi muộn</th>
                      <th className="text-right px-3 py-2.5 font-semibold text-slate-600 w-20">Khấu trừ</th>
                      <th className="text-right px-3 py-2.5 font-semibold text-slate-600 w-32">Lương dự kiến</th>
                    </tr>
                  </thead>
                  <tbody>
                    {payroll?.map((p: PerformanceData) => (
                      <tr key={p.maNV} className="border-b hover:bg-slate-50">
                        <td className="px-4 py-2.5">
                          <div className="font-medium text-slate-800">{p.hoTen}</div>
                          <div className="text-[10px] text-slate-400">{p.chucVu}</div>
                        </td>
                        <td className="px-3 py-2.5 text-center">
                          {p.soPhieuKham > 0 ? (
                            <Badge variant="outline" className="text-[10px] text-blue-600 border-blue-200">
                              {p.soPhieuKham}
                            </Badge>
                          ) : <span className="text-slate-300">—</span>}
                        </td>
                        <td className="px-3 py-2.5 text-right font-semibold text-blue-600">
                          {p.tongDoanhThu > 0 ? fmt(p.tongDoanhThu) : <span className="text-slate-300 font-normal">—</span>}
                        </td>
                        <td className="px-3 py-2.5 text-center text-slate-500">
                          {p.phanTramHoaHong > 0 ? `${p.phanTramHoaHong}%` : '—'}
                        </td>
                        <td className="px-3 py-2.5 text-right text-green-600 font-semibold">
                          {p.hoaHong > 0 ? fmt(p.hoaHong) : <span className="text-slate-300 font-normal">—</span>}
                        </td>
                        <td className="px-3 py-2.5 text-right text-slate-700">
                          {fmt(p.luongCoBan)}
                        </td>
                        <td className="px-3 py-2.5 text-center">
                          {p.soLanDiMuon > 0 ? (
                            <Badge variant="outline" className="text-[10px] text-red-600 border-red-200">
                              {p.soLanDiMuon} lần
                            </Badge>
                          ) : <span className="text-slate-300">—</span>}
                        </td>
                        <td className="px-3 py-2.5 text-right">
                          {p.khauTru > 0 ? (
                            <span className="text-red-500 font-medium">-{fmt(p.khauTru)}</span>
                          ) : <span className="text-slate-300">—</span>}
                        </td>
                        <td className="px-3 py-2.5 text-right">
                          <span className={cn(
                            'font-bold text-sm',
                            p.luongDuKien > p.luongCoBan ? 'text-green-600' : 'text-slate-800',
                          )}>
                            {fmt(p.luongDuKien)}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                  {payroll?.length ? (
                    <tfoot className="bg-slate-50 border-t-2">
                      <tr>
                        <td className="px-4 py-2.5 font-semibold text-slate-700" colSpan={8}>Tổng chi lương</td>
                        <td className="px-3 py-2.5 text-right font-bold text-base text-amber-600">
                          {fmt(totalPayroll)}
                        </td>
                      </tr>
                    </tfoot>
                  ) : null}
                </table>
              </div>
            </div>

            {/* Note on deduction rules */}
            <div className="text-[10px] text-slate-400 bg-white border rounded px-3 py-2">
              <strong>Quy tắc tính lương:</strong> Lương dự kiến = Lương cơ bản + (Doanh thu × Hoa hồng%) − Khấu trừ.
              Mỗi lần đi muộn: −50.000đ · Mỗi lần về sớm: −25.000đ.
            </div>
          </>
        )}
      </div>
    </div>
  )
}
