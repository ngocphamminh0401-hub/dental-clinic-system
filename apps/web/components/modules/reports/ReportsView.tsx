'use client'

import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import {
  TrendingUp, Users, UserPlus, Package,
  FileSpreadsheet, FileText, RefreshCw, Loader2, BarChart2,
} from 'lucide-react'
import { reportsApi } from '@/lib/api'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { RevenueChart } from './RevenueChart'
import { PatientTrafficChart } from './PatientTrafficChart'
import { PaymentMethodChart } from './PaymentMethodChart'
import { ReportsDataTable } from './ReportsDataTable'
import type { DateRange } from '@/types/reports'

const fmt = (n: number) =>
  new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(n)

function defaultRange(): DateRange {
  const now = new Date()
  const start = new Date(now.getFullYear(), now.getMonth(), 1)
  return {
    startDate: start.toISOString().slice(0, 10),
    endDate: now.toISOString().slice(0, 10),
  }
}

function KpiCard({
  label, value, sub, icon: Icon, color, bg,
}: {
  label: string
  value: string
  sub?: string
  icon: React.ElementType
  color: string
  bg: string
}) {
  return (
    <div className="bg-white rounded-xl border shadow-sm p-4">
      <div className={cn('h-9 w-9 rounded-lg flex items-center justify-center mb-3', bg)}>
        <Icon className={cn('h-5 w-5', color)} />
      </div>
      <p className="text-[11px] text-slate-500 mb-0.5">{label}</p>
      <p className={cn('text-lg font-bold leading-tight', color)}>{value}</p>
      {sub && <p className="text-[10px] text-slate-400 mt-0.5">{sub}</p>}
    </div>
  )
}

function ChartCard({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="bg-white rounded-xl border shadow-sm p-4">
      <p className="text-xs font-semibold text-slate-700 mb-3">{title}</p>
      {children}
    </div>
  )
}

export function ReportsView() {
  const [range, setRange] = useState<DateRange>(defaultRange)
  const [pendingRange, setPendingRange] = useState<DateRange>(defaultRange)
  const [excelLoading, setExcelLoading] = useState(false)
  const [pdfLoading, setPdfLoading] = useState(false)

  const { data: revenue, isLoading: revLoading, refetch: refetchRev } = useQuery({
    queryKey: ['reports-revenue', range],
    queryFn: () => reportsApi.getRevenue(range),
  })

  const { data: patients, isLoading: patLoading } = useQuery({
    queryKey: ['reports-patients', range],
    queryFn: () => reportsApi.getPatients(range),
  })

  const { data: materials, isLoading: matLoading } = useQuery({
    queryKey: ['reports-materials', range],
    queryFn: () => reportsApi.getMaterials(range),
  })

  const isLoading = revLoading || patLoading || matLoading

  const applyRange = () => setRange({ ...pendingRange })

  const handleExcel = async () => {
    setExcelLoading(true)
    try { await reportsApi.downloadExcel(range) }
    finally { setExcelLoading(false) }
  }

  const handlePdf = async () => {
    setPdfLoading(true)
    try { await reportsApi.downloadPdf(range) }
    finally { setPdfLoading(false) }
  }

  const totalMaterialCost = materials?.reduce((s, m) => s + m.tongChiPhi, 0) ?? 0

  return (
    <div className="h-full flex flex-col overflow-auto bg-slate-50">
      {/* ── Top bar ── */}
      <div className="bg-white border-b px-4 py-3 flex flex-wrap items-center gap-3">
        <BarChart2 className="h-4 w-4 text-blue-500 shrink-0" />
        <span className="text-sm font-semibold text-slate-700">Báo cáo thống kê</span>

        {/* Date range inputs */}
        <div className="flex items-center gap-2 ml-auto">
          <span className="text-xs text-slate-500">Từ</span>
          <input
            type="date"
            value={pendingRange.startDate}
            onChange={(e) => setPendingRange((r) => ({ ...r, startDate: e.target.value }))}
            className="h-7 text-xs border border-slate-200 rounded px-2 focus:outline-none focus:ring-1 focus:ring-blue-400"
          />
          <span className="text-xs text-slate-500">đến</span>
          <input
            type="date"
            value={pendingRange.endDate}
            onChange={(e) => setPendingRange((r) => ({ ...r, endDate: e.target.value }))}
            className="h-7 text-xs border border-slate-200 rounded px-2 focus:outline-none focus:ring-1 focus:ring-blue-400"
          />
          <Button size="sm" className="h-7 px-3 text-xs" onClick={applyRange}>
            Xem
          </Button>
          <Button
            size="sm" variant="ghost" className="h-7 px-2"
            onClick={() => refetchRev()} disabled={isLoading}
          >
            <RefreshCw className={cn('h-3.5 w-3.5', isLoading && 'animate-spin')} />
          </Button>
        </div>

        {/* Export buttons */}
        <div className="flex items-center gap-2 border-l pl-3">
          <Button
            size="sm" variant="outline"
            className="h-7 px-3 text-xs text-emerald-700 border-emerald-300 hover:bg-emerald-50"
            onClick={handleExcel} disabled={excelLoading}
          >
            {excelLoading
              ? <Loader2 className="h-3.5 w-3.5 animate-spin mr-1" />
              : <FileSpreadsheet className="h-3.5 w-3.5 mr-1" />}
            Xuất Excel
          </Button>
          <Button
            size="sm" variant="outline"
            className="h-7 px-3 text-xs text-rose-700 border-rose-300 hover:bg-rose-50"
            onClick={handlePdf} disabled={pdfLoading}
          >
            {pdfLoading
              ? <Loader2 className="h-3.5 w-3.5 animate-spin mr-1" />
              : <FileText className="h-3.5 w-3.5 mr-1" />}
            Xuất PDF
          </Button>
        </div>
      </div>

      <div className="flex-1 p-4 space-y-4 min-w-0">
        {/* ── KPI Cards ── */}
        <div className="grid grid-cols-4 gap-3">
          <KpiCard
            label="Tổng doanh thu"
            value={revenue ? fmt(revenue.totals.revenue) : '—'}
            sub={`Lợi nhuận: ${revenue ? fmt(revenue.totals.profit) : '—'}`}
            icon={TrendingUp}
            color="text-blue-600"
            bg="bg-blue-50"
          />
          <KpiCard
            label="Tổng lượt khám"
            value={patients ? String(patients.totalVisits) : '—'}
            sub="Trong kỳ báo cáo"
            icon={Users}
            color="text-violet-600"
            bg="bg-violet-50"
          />
          <KpiCard
            label="Bệnh nhân mới"
            value={patients ? String(patients.newPatients) : '—'}
            sub="Đăng ký trong kỳ"
            icon={UserPlus}
            color="text-emerald-600"
            bg="bg-emerald-50"
          />
          <KpiCard
            label="Chi phí vật tư"
            value={fmt(totalMaterialCost)}
            sub="Top 10 vật tư tiêu hao"
            icon={Package}
            color="text-amber-600"
            bg="bg-amber-50"
          />
        </div>

        {/* ── Charts row 1 ── */}
        <div className="grid grid-cols-3 gap-4">
          <div className="col-span-2">
            <ChartCard title="Xu hướng doanh thu / chi phí theo ngày">
              {revLoading
                ? <div className="h-[280px] flex items-center justify-center text-slate-400"><Loader2 className="h-5 w-5 animate-spin mr-2" />Đang tải...</div>
                : <RevenueChart data={revenue?.daily ?? []} />}
            </ChartCard>
          </div>

          <ChartCard title="Tỷ trọng phương thức thanh toán">
            {patLoading
              ? <div className="h-[280px] flex items-center justify-center text-slate-400"><Loader2 className="h-5 w-5 animate-spin mr-2" />Đang tải...</div>
              : <PaymentMethodChart data={patients?.byPaymentMethod ?? []} />}
          </ChartCard>
        </div>

        {/* ── Charts row 2 ── */}
        <div className="grid grid-cols-3 gap-4">
          <div className="col-span-2">
            <ChartCard title="Lượt khám theo bác sĩ / nhân viên">
              {patLoading
                ? <div className="h-[280px] flex items-center justify-center text-slate-400"><Loader2 className="h-5 w-5 animate-spin mr-2" />Đang tải...</div>
                : <PatientTrafficChart data={patients?.byDoctor ?? []} />}
            </ChartCard>
          </div>

          {/* Top materials mini table */}
          <div className="bg-white rounded-xl border shadow-sm p-4">
            <p className="text-xs font-semibold text-slate-700 mb-3">
              Top 10 vật tư tiêu hao nhiều nhất
            </p>
            {matLoading
              ? <div className="h-40 flex items-center justify-center text-slate-400"><Loader2 className="h-4 w-4 animate-spin" /></div>
              : (
                <div className="space-y-1.5 overflow-auto max-h-[260px]">
                  {(materials ?? []).map((m) => (
                    <div key={m.maVT} className="flex items-center gap-2 text-xs py-1 border-b last:border-0">
                      <span className="h-5 w-5 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center text-[9px] font-bold shrink-0">
                        {m.rank}
                      </span>
                      <span className="flex-1 text-slate-700 truncate">{m.tenVT}</span>
                      <span className="text-slate-500 shrink-0">{m.soLuong} {m.donViTinh}</span>
                    </div>
                  ))}
                  {!materials?.length && (
                    <p className="text-slate-400 text-center py-4">Không có dữ liệu</p>
                  )}
                </div>
              )}
          </div>
        </div>

        {/* ── Data table ── */}
        <ReportsDataTable data={revenue?.daily ?? []} />
      </div>
    </div>
  )
}
