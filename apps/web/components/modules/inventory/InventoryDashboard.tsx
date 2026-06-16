'use client'

import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
} from 'recharts'
import {
  Loader2,
  PackageSearch,
  AlertTriangle,
  CalendarClock,
  Warehouse,
  TrendingDown,
  CreditCard,
  Building2,
  ChevronDown,
  ChevronUp,
} from 'lucide-react'
import { format } from 'date-fns'
import { inventoryApi } from '@/lib/api'
import { useAuthStore } from '@/store/auth.store'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { cn } from '@/lib/utils'
import type { ChartPeriod, PhuongThucThanhToan } from '@/types/inventory'

const fmt = (n: number) =>
  new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(n)

const fmtShort = (n: number) => {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}tr`
  if (n >= 1_000) return `${(n / 1_000).toFixed(0)}k`
  return String(n)
}

const PIE_COLORS = ['#6366f1', '#f59e0b', '#10b981', '#ef4444', '#3b82f6', '#8b5cf6', '#ec4899', '#14b8a6']

const PERIOD_LABELS: Record<ChartPeriod, string> = {
  '30d': '30 ngày',
  quarter: 'Quý này',
  year: 'Năm nay',
}

// ─── Custom Donut label ───────────────────────────────────────────────────────

const renderCustomPieLabel = ({
  cx, cy, midAngle, innerRadius, outerRadius, percent,
}: any) => {
  if (percent < 0.06) return null
  const RADIAN = Math.PI / 180
  const radius = innerRadius + (outerRadius - innerRadius) * 0.55
  const x = cx + radius * Math.cos(-midAngle * RADIAN)
  const y = cy + radius * Math.sin(-midAngle * RADIAN)
  return (
    <text x={x} y={y} fill="white" textAnchor="middle" dominantBaseline="central" fontSize={11} fontWeight={600}>
      {`${(percent * 100).toFixed(0)}%`}
    </text>
  )
}

// ─── Custom Pie Tooltip ───────────────────────────────────────────────────────

const PieTooltip = ({ active, payload }: any) => {
  if (!active || !payload?.length) return null
  const d = payload[0]
  return (
    <div className="bg-white border border-slate-200 rounded-lg shadow-lg px-3 py-2 text-xs">
      <p className="font-semibold text-slate-800">{d.name}</p>
      <p className="text-slate-600">Giá trị: <span className="font-bold text-indigo-600">{fmt(d.value)}</span></p>
      <p className="text-slate-400">{d.payload.soMat} mặt hàng</p>
    </div>
  )
}

// ─── PayDebtPanel ─────────────────────────────────────────────────────────────

function PayDebtPanel() {
  const user = useAuthStore((s) => s.user)
  const qc = useQueryClient()
  const { data: suppliers = [] } = useQuery({
    queryKey: ['inventory-suppliers-debt'],
    queryFn: () => inventoryApi.listSuppliers(),
  })

  const [selectedNCC, setSelectedNCC] = useState('')
  const [soTien, setSoTien] = useState('')
  const [phuongThuc, setPhuongThuc] = useState<PhuongThucThanhToan>('TienMat')
  const [expanded, setExpanded] = useState(false)

  const suppliersWithDebt = suppliers.filter((s) => Number(s.duNo ?? 0) > 0)
  const selectedSupplier = suppliers.find((s) => s.maNCC === selectedNCC)
  const maxDebt = Number(selectedSupplier?.duNo ?? 0)
  const canPay = selectedNCC && parseFloat(soTien) > 0 && parseFloat(soTien) <= maxDebt

  const mutation = useMutation({
    mutationFn: () =>
      inventoryApi.paySupplierDebt(selectedNCC, {
        soTien: parseFloat(soTien),
        phuongThuc,
        maNV: user?.maNV ?? 'NV001',
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['inventory-suppliers-debt'] })
      qc.invalidateQueries({ queryKey: ['inventory-suppliers'] })
      setSelectedNCC('')
      setSoTien('')
    },
  })

  return (
    <div className="bg-white rounded-lg border">
      <button
        className="w-full flex items-center justify-between px-4 py-3 text-left"
        onClick={() => setExpanded((v) => !v)}
      >
        <div className="flex items-center gap-2">
          <Building2 className="h-4 w-4 text-indigo-500" />
          <span className="text-sm font-semibold text-slate-700">Công nợ nhà cung cấp</span>
          {suppliersWithDebt.length > 0 && (
            <Badge variant="outline" className="text-red-600 border-red-200 bg-red-50 text-[10px]">
              {suppliersWithDebt.length} NCC có nợ
            </Badge>
          )}
        </div>
        {expanded ? <ChevronUp className="h-4 w-4 text-slate-400" /> : <ChevronDown className="h-4 w-4 text-slate-400" />}
      </button>

      {expanded && (
        <div className="border-t px-4 py-4 space-y-4">
          {suppliersWithDebt.length === 0 ? (
            <p className="text-xs text-slate-400 text-center py-3">Không có nhà cung cấp nào đang có nợ</p>
          ) : (
            <div className="overflow-auto max-h-48">
              <table className="w-full text-xs">
                <thead className="bg-slate-50 border-b">
                  <tr>
                    <th className="text-left px-3 py-2 font-semibold text-slate-500">Nhà cung cấp</th>
                    <th className="text-right px-3 py-2 font-semibold text-slate-500">Dư nợ</th>
                    <th className="text-center px-3 py-2 font-semibold text-slate-500 w-20">Chọn</th>
                  </tr>
                </thead>
                <tbody>
                  {suppliersWithDebt.map((s) => (
                    <tr key={s.maNCC} className="border-b hover:bg-slate-50">
                      <td className="px-3 py-2 font-medium text-slate-700">{s.tenNCC}</td>
                      <td className="px-3 py-2 text-right font-bold text-red-600">{fmt(Number(s.duNo))}</td>
                      <td className="px-3 py-2 text-center">
                        <button
                          onClick={() => { setSelectedNCC(s.maNCC); setSoTien(String(Number(s.duNo))) }}
                          className="text-[11px] text-indigo-600 hover:underline"
                        >
                          Thanh toán
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          {selectedNCC && (
            <div className="border border-indigo-100 bg-indigo-50/50 rounded-lg p-3 space-y-3">
              <p className="text-xs font-semibold text-indigo-700">
                Trả nợ: <span className="font-bold">{selectedSupplier?.tenNCC}</span>
                <span className="ml-2 text-red-600">(Dư nợ: {fmt(maxDebt)})</span>
              </p>
              <div className="grid grid-cols-3 gap-2">
                <div className="space-y-1">
                  <Label className="text-xs">Số tiền thanh toán</Label>
                  <Input type="number" min={1} max={maxDebt} value={soTien} onChange={(e) => setSoTien(e.target.value)} className="h-8 text-xs" />
                </div>
                <div className="space-y-1">
                  <Label className="text-xs">Phương thức</Label>
                  <Select value={phuongThuc} onValueChange={(v) => setPhuongThuc(v as PhuongThucThanhToan)}>
                    <SelectTrigger className="h-8 text-xs"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="TienMat" className="text-xs">Tiền mặt</SelectItem>
                      <SelectItem value="ChuyenKhoan" className="text-xs">Chuyển khoản</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex items-end gap-2">
                  <Button size="sm" className="h-8 text-xs bg-indigo-600 hover:bg-indigo-700 flex-1" disabled={!canPay || mutation.isPending} onClick={() => mutation.mutate()}>
                    {mutation.isPending ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <CreditCard className="h-3.5 w-3.5 mr-1" />}
                    Xác nhận
                  </Button>
                  <Button size="sm" variant="ghost" className="h-8 text-xs" onClick={() => setSelectedNCC('')}>Hủy</Button>
                </div>
              </div>
              {mutation.isSuccess && <p className="text-xs text-green-600 font-medium">✓ Đã ghi nhận thanh toán</p>}
            </div>
          )}
        </div>
      )}
    </div>
  )
}

// ─── InventoryDashboard ───────────────────────────────────────────────────────

interface Props {
  onNavigate?: (tab: string) => void
}

export function InventoryDashboard({ onNavigate }: Props) {
  const [chartPeriod, setChartPeriod] = useState<ChartPeriod>('year')

  const { data: stats, isLoading: statsLoading } = useQuery({
    queryKey: ['inventory-stats'],
    queryFn: () => inventoryApi.getStats(),
    refetchInterval: 60_000,
  })

  const { data: lowStock, isLoading: lowLoading } = useQuery({
    queryKey: ['inventory-low-stock'],
    queryFn: () => inventoryApi.getLowStock(),
  })

  const { data: expiring, isLoading: expLoading } = useQuery({
    queryKey: ['inventory-expiring'],
    queryFn: () => inventoryApi.getExpiring(30),
  })

  const { data: groupStats = [] } = useQuery({
    queryKey: ['inventory-group-stats'],
    queryFn: () => inventoryApi.getGroupStats(),
    staleTime: 5 * 60_000,
  })

  const { data: monthlyStats = [] } = useQuery({
    queryKey: ['inventory-monthly-stats', chartPeriod],
    queryFn: () => inventoryApi.getMonthlyStats(chartPeriod),
    staleTime: 5 * 60_000,
  })

  const { data: top5 = [] } = useQuery({
    queryKey: ['inventory-top5', chartPeriod],
    queryFn: () => inventoryApi.getTop5Supplies(chartPeriod),
    staleTime: 5 * 60_000,
  })

  const kpiCards = [
    {
      label: 'Tổng giá trị kho',
      value: stats ? fmt(stats.tongGiaTri) : '—',
      icon: Warehouse,
      color: 'text-blue-700',
      bg: 'bg-blue-50 border-blue-200',
    },
    {
      label: 'Mặt hàng sắp hết',
      value: stats ? String(stats.soMatHangSapHet) : '—',
      icon: TrendingDown,
      color: stats && stats.soMatHangSapHet > 0 ? 'text-red-700' : 'text-slate-600',
      bg: stats && stats.soMatHangSapHet > 0 ? 'bg-red-50 border-red-200' : 'bg-slate-50 border-slate-200',
    },
    {
      label: 'Hàng cận/hết hạn (30 ngày)',
      value: stats ? String(stats.soHangCanDate) : '—',
      icon: CalendarClock,
      color: stats && stats.soHangCanDate > 0 ? 'text-amber-700' : 'text-slate-600',
      bg: stats && stats.soHangCanDate > 0 ? 'bg-amber-50 border-amber-200' : 'bg-slate-50 border-slate-200',
    },
  ]

  const maxTop5 = Math.max(...top5.map((r) => r.tongXuat), 1)

  return (
    <div className="h-full overflow-y-auto p-4 space-y-4">
      {/* ── KPI Cards ── */}
      <div className="grid grid-cols-3 gap-3">
        {kpiCards.map((card) => (
          <div key={card.label} className={`rounded-lg border p-4 ${card.bg} flex items-start gap-3`}>
            <div className={`h-9 w-9 rounded-lg flex items-center justify-center shrink-0 ${card.bg}`}>
              <card.icon className={`h-5 w-5 ${card.color}`} />
            </div>
            <div className="min-w-0">
              <p className="text-[10px] text-slate-500 uppercase tracking-wide font-medium">{card.label}</p>
              {statsLoading ? (
                <Loader2 className="h-4 w-4 animate-spin mt-1 text-slate-400" />
              ) : (
                <p className={`text-xl font-bold mt-0.5 ${card.color} truncate`}>{card.value}</p>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* ── Period filter ── */}
      <div className="flex items-center gap-2">
        <span className="text-[11px] text-slate-500 font-medium">Khoảng thời gian:</span>
        <div className="flex gap-1">
          {(Object.entries(PERIOD_LABELS) as [ChartPeriod, string][]).map(([val, label]) => (
            <button
              key={val}
              onClick={() => setChartPeriod(val)}
              className={cn(
                'px-3 py-1 rounded-full text-[11px] font-medium border transition-colors',
                chartPeriod === val
                  ? 'bg-indigo-600 text-white border-indigo-600'
                  : 'bg-white text-slate-500 border-slate-200 hover:border-indigo-300 hover:text-indigo-600',
              )}
            >
              {label}
            </button>
          ))}
        </div>
        <span className="text-[10px] text-slate-400 ml-1">Áp dụng cho biểu đồ 2 &amp; 3</span>
      </div>

      {/* ── 3 biểu đồ trên cùng 1 hàng ── */}
      <div className="grid grid-cols-3 gap-4">

        {/* Chart 2: Biến động giá trị Nhập-Xuất */}
        <div className="bg-white rounded-lg border p-4 flex flex-col">
          <div className="mb-3">
            <p className="text-xs font-semibold text-slate-700">Biến động giá trị Nhập – Xuất</p>
            <p className="text-[10px] text-slate-400">Đơn vị: VNĐ · Kỳ: {PERIOD_LABELS[chartPeriod]}</p>
          </div>
          {monthlyStats.length === 0 ? (
            <div className="flex-1 flex items-center justify-center text-slate-300 text-xs min-h-[200px]">Chưa có dữ liệu</div>
          ) : (
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={monthlyStats} margin={{ top: 4, right: 8, left: 0, bottom: 0 }} barGap={2}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                <XAxis dataKey="thang" tick={{ fontSize: 9 }} axisLine={false} tickLine={false} />
                <YAxis tickFormatter={fmtShort} tick={{ fontSize: 9 }} width={40} axisLine={false} tickLine={false} />
                <Tooltip
                  formatter={(v: number, name: string) => [fmt(v), name === 'tongNhap' ? 'Nhập kho' : 'Xuất kho']}
                  labelStyle={{ fontSize: 11, fontWeight: 600 }}
                  contentStyle={{ fontSize: 11, borderRadius: 8, border: '1px solid #e2e8f0' }}
                />
                <Legend
                  wrapperStyle={{ fontSize: 10 }}
                  formatter={(val) => val === 'tongNhap' ? 'Nhập kho' : 'Xuất kho'}
                />
                <Bar dataKey="tongNhap" name="tongNhap" fill="#6366f1" radius={[3, 3, 0, 0]} maxBarSize={24} />
                <Bar dataKey="tongXuat" name="tongXuat" fill="#f59e0b" radius={[3, 3, 0, 0]} maxBarSize={24} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Chart 1: Cơ cấu giá trị tồn kho theo nhóm */}
        <div className="bg-white rounded-lg border p-4 flex flex-col">
          <div className="mb-3">
            <p className="text-xs font-semibold text-slate-700">Cơ cấu giá trị tồn kho theo nhóm</p>
            <p className="text-[10px] text-slate-400">Tỷ lệ % giá trị theo từng nhóm vật tư</p>
          </div>
          {groupStats.length === 0 ? (
            <div className="flex-1 flex items-center justify-center text-slate-300 text-xs min-h-[200px]">Chưa có dữ liệu</div>
          ) : (
            <div className="flex flex-col items-center gap-3 flex-1">
              <ResponsiveContainer width="100%" height={170}>
                <PieChart>
                  <Pie
                    data={groupStats}
                    dataKey="giaTri"
                    nameKey="tenNhom"
                    cx="50%"
                    cy="50%"
                    outerRadius={75}
                    innerRadius={38}
                    labelLine={false}
                    label={renderCustomPieLabel}
                  >
                    {groupStats.map((_, i) => (
                      <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip content={<PieTooltip />} />
                </PieChart>
              </ResponsiveContainer>
              <div className="w-full space-y-1.5">
                {groupStats.slice(0, 5).map((g, i) => (
                  <div key={g.tenNhom} className="flex items-center gap-2 min-w-0">
                    <span className="h-2 w-2 rounded-full shrink-0" style={{ background: PIE_COLORS[i % PIE_COLORS.length] }} />
                    <span className="text-[10px] text-slate-600 truncate flex-1">{g.tenNhom}</span>
                    <span className="text-[10px] font-semibold text-slate-700 shrink-0">{fmt(g.giaTri)}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Chart 3: Top 5 vật tư tiêu hao nhiều nhất */}
        <div className="bg-white rounded-lg border p-4 flex flex-col">
          <div className="mb-3">
            <p className="text-xs font-semibold text-slate-700">Top 5 vật tư tiêu hao nhiều nhất</p>
            <p className="text-[10px] text-slate-400">Tổng số lượng xuất kho · Kỳ: {PERIOD_LABELS[chartPeriod]}</p>
          </div>
          {top5.length === 0 ? (
            <div className="flex-1 flex items-center justify-center text-slate-300 text-xs min-h-[200px]">Chưa có dữ liệu xuất kho</div>
          ) : (
            <div className="flex flex-col justify-center gap-3 flex-1">
              {top5.map((row, i) => (
                <div key={row.maVT} className="flex items-center gap-2.5">
                  <span className={cn(
                    'w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold shrink-0',
                    i === 0 ? 'bg-indigo-100 text-indigo-700' :
                    i === 1 ? 'bg-violet-100 text-violet-700' :
                    i === 2 ? 'bg-sky-100 text-sky-700' : 'bg-slate-100 text-slate-500',
                  )}>
                    {i + 1}
                  </span>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-0.5">
                      <span className="text-[11px] font-medium text-slate-700 truncate">{row.tenVT}</span>
                      <span className="text-[11px] font-bold text-slate-800 ml-1.5 shrink-0">{row.tongXuat.toLocaleString('vi-VN')}</span>
                    </div>
                    <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className={cn(
                          'h-full rounded-full transition-all',
                          i === 0 ? 'bg-indigo-500' :
                          i === 1 ? 'bg-violet-400' :
                          i === 2 ? 'bg-sky-400' : 'bg-slate-300',
                        )}
                        style={{ width: `${(row.tongXuat / maxTop5) * 100}%` }}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

      </div>

      {/* ── Alert tables ── */}
      <div className="grid grid-cols-2 gap-4">
        {/* Low Stock */}
        <div className="bg-white rounded-lg border">
          <div className="flex items-center justify-between px-4 py-3 border-b">
            <div className="flex items-center gap-2">
              <TrendingDown className="h-4 w-4 text-red-500" />
              <span className="text-sm font-semibold text-slate-700">Cảnh báo sắp hết hàng</span>
              {lowStock && lowStock.length > 0 && (
                <Badge variant="outline" className="text-red-600 border-red-200 bg-red-50 text-[10px]">{lowStock.length}</Badge>
              )}
            </div>
            <Button size="sm" variant="ghost" className="h-6 text-[11px] text-slate-500" onClick={() => onNavigate?.('catalog')}>
              Xem tất cả
            </Button>
          </div>
          <div className="overflow-auto max-h-48">
            {lowLoading ? (
              <div className="flex items-center justify-center py-8 text-slate-400">
                <Loader2 className="h-4 w-4 animate-spin mr-2" />
                <span className="text-xs">Đang tải...</span>
              </div>
            ) : !lowStock?.length ? (
              <div className="flex flex-col items-center justify-center py-8 text-slate-400 gap-1">
                <PackageSearch className="h-8 w-8 opacity-20" />
                <p className="text-xs">Không có cảnh báo</p>
              </div>
            ) : (
              <table className="w-full text-xs">
                <thead className="bg-slate-50 border-b">
                  <tr>
                    <th className="text-left px-3 py-2 font-semibold text-slate-500">Tên hàng</th>
                    <th className="text-center px-3 py-2 font-semibold text-slate-500">Loại</th>
                    <th className="text-right px-3 py-2 font-semibold text-slate-500">Tồn kho</th>
                    <th className="text-right px-3 py-2 font-semibold text-slate-500">Tối thiểu</th>
                  </tr>
                </thead>
                <tbody>
                  {lowStock.map((item) => (
                    <tr key={`${item.loai}-${item.id}`} className="border-b hover:bg-slate-50">
                      <td className="px-3 py-2">
                        <p className="font-medium text-slate-800 truncate max-w-[140px]">{item.ten}</p>
                        <p className="text-slate-400 font-mono text-[10px]">{item.id}</p>
                      </td>
                      <td className="px-3 py-2 text-center">
                        <Badge variant="outline" className={cn(
                          item.loai === 'vatTieu' ? 'bg-orange-50 text-orange-700 border-orange-200' : 'bg-blue-50 text-blue-700 border-blue-200',
                          'text-[10px]',
                        )}>
                          {item.loai === 'vatTieu' ? 'Vật tư' : 'Thuốc'}
                        </Badge>
                      </td>
                      <td className="px-3 py-2 text-right">
                        <span className={cn(
                          'font-bold',
                          item.tonKho === 0 ? 'text-red-600' :
                          item.tonKho <= item.tonToiThieu * 0.5 ? 'text-red-500' : 'text-amber-600',
                        )}>
                          {item.tonKho} {item.donViTinh}
                        </span>
                      </td>
                      <td className="px-3 py-2 text-right text-slate-500">{item.tonToiThieu} {item.donViTinh}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>

        {/* Expiring */}
        <div className="bg-white rounded-lg border">
          <div className="flex items-center justify-between px-4 py-3 border-b">
            <div className="flex items-center gap-2">
              <CalendarClock className="h-4 w-4 text-amber-500" />
              <span className="text-sm font-semibold text-slate-700">Cảnh báo hạn sử dụng</span>
              {expiring && expiring.length > 0 && (
                <Badge variant="outline" className="text-amber-600 border-amber-200 bg-amber-50 text-[10px]">{expiring.length}</Badge>
              )}
            </div>
            <Button size="sm" variant="ghost" className="h-6 text-[11px] text-slate-500" onClick={() => onNavigate?.('catalog')}>
              Xem tất cả
            </Button>
          </div>
          <div className="overflow-auto max-h-48">
            {expLoading ? (
              <div className="flex items-center justify-center py-8 text-slate-400">
                <Loader2 className="h-4 w-4 animate-spin mr-2" />
                <span className="text-xs">Đang tải...</span>
              </div>
            ) : !expiring?.length ? (
              <div className="flex flex-col items-center justify-center py-8 text-slate-400 gap-1">
                <CalendarClock className="h-8 w-8 opacity-20" />
                <p className="text-xs">Không có cảnh báo</p>
              </div>
            ) : (
              <table className="w-full text-xs">
                <thead className="bg-slate-50 border-b">
                  <tr>
                    <th className="text-left px-3 py-2 font-semibold text-slate-500">Tên hàng</th>
                    <th className="text-right px-3 py-2 font-semibold text-slate-500">SL lô</th>
                    <th className="text-center px-3 py-2 font-semibold text-slate-500">Hạn SD</th>
                    <th className="text-center px-3 py-2 font-semibold text-slate-500">TT</th>
                  </tr>
                </thead>
                <tbody>
                  {expiring.map((item, i) => (
                    <tr key={i} className="border-b hover:bg-slate-50">
                      <td className="px-3 py-2">
                        <p className="font-medium text-slate-800 truncate max-w-[130px]">{item.tenVT}</p>
                        <p className="text-slate-400 font-mono text-[10px]">{item.maVT}</p>
                      </td>
                      <td className="px-3 py-2 text-right font-medium text-slate-700">{item.soLuong}</td>
                      <td className="px-3 py-2 text-center">
                        <span className={item.trangThai === 'expired' ? 'text-red-600 font-medium' : 'text-amber-600'}>
                          {format(new Date(item.hanSuDung), 'dd/MM/yyyy')}
                        </span>
                      </td>
                      <td className="px-3 py-2 text-center">
                        <Badge variant="outline" className={item.trangThai === 'expired'
                          ? 'bg-red-50 text-red-700 border-red-200 text-[10px]'
                          : 'bg-amber-50 text-amber-700 border-amber-200 text-[10px]'
                        }>
                          {item.trangThai === 'expired'
                            ? <><AlertTriangle className="h-2.5 w-2.5 mr-0.5 inline" />Hết hạn</>
                            : 'Cận date'
                          }
                        </Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </div>

      {/* ── Supplier Debt ── */}
      <PayDebtPanel />

      {/* ── Quick actions ── */}
      <div className="bg-white rounded-lg border p-4">
        <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-3">Thao tác nhanh</p>
        <div className="flex gap-2">
          <Button size="sm" className="text-xs bg-orange-600 hover:bg-orange-700" onClick={() => onNavigate?.('receipt')}>
            Lập phiếu nhập kho
          </Button>
          <Button size="sm" variant="outline" className="text-xs" onClick={() => onNavigate?.('issue')}>
            Lập phiếu xuất kho
          </Button>
          <Button size="sm" variant="outline" className="text-xs" onClick={() => onNavigate?.('catalog')}>
            Xem danh mục vật tư
          </Button>
        </div>
      </div>
    </div>
  )
}
