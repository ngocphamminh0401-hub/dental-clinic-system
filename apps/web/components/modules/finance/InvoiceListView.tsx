'use client'

import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import {
  Loader2,
  Receipt,
  ReceiptText,
  Landmark,
  TrendingUp,
  CreditCard,
  RefreshCw,
} from 'lucide-react'
import { format } from 'date-fns'
import { financeApi } from '@/lib/api'
import type { ThanhToanItem } from '@/types/finance'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { BillingView } from './BillingView'
import { DebtManagementView } from './DebtManagementView'
import { RevenueDashboardView } from './RevenueDashboardView'

const fmt = (n: number) =>
  new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(n)

const TRANG_THAI_CFG: Record<string, { label: string; cls: string }> = {
  ChuaThanhToan: { label: 'Chưa TT', cls: 'bg-slate-50 text-slate-600 border-slate-200' },
  DaThanhToan: { label: 'Đã TT', cls: 'bg-green-50 text-green-700 border-green-200' },
  No: { label: 'Nợ', cls: 'bg-red-50 text-red-700 border-red-200' },
}

const PHUONG_THUC_LABELS: Record<string, string> = {
  TienMat: 'Tiền mặt',
  ChuyenKhoan: 'Chuyển khoản',
  The: 'Thẻ',
  Khac: 'Khác',
}

type Tab = 'invoices' | 'debts' | 'revenue'

interface Props {
  tab?: { params?: Record<string, unknown> }
}

export function InvoiceListView({ tab }: Props) {
  const [activeTab, setActiveTab] = useState<Tab>('invoices')
  const [showBillingDialog, setShowBillingDialog] = useState(false)
  const [selectedInvoice, setSelectedInvoice] = useState<ThanhToanItem | null>(null)

  // Invoice list filters
  const [filterStatus, setFilterStatus] = useState('all')
  const [filterFrom, setFilterFrom] = useState('')
  const [filterTo, setFilterTo] = useState('')
  const [appliedFilter, setAppliedFilter] = useState({
    trangThai: 'all',
    tuNgay: '',
    denNgay: '',
  })

  const { data, isLoading, refetch } = useQuery({
    queryKey: ['invoices', appliedFilter],
    queryFn: () =>
      financeApi.listInvoices({
        trangThai: appliedFilter.trangThai === 'all' ? undefined : appliedFilter.trangThai,
        tuNgay: appliedFilter.tuNgay || undefined,
        denNgay: appliedFilter.denNgay || undefined,
        limit: 50,
      }),
    enabled: activeTab === 'invoices',
  })

  const tabs: { id: Tab; label: string; icon: React.ElementType }[] = [
    { id: 'invoices', label: 'Hóa đơn', icon: ReceiptText },
    { id: 'debts', label: 'Công nợ', icon: Landmark },
    { id: 'revenue', label: 'Doanh thu', icon: TrendingUp },
  ]

  return (
    <div className="h-full flex flex-col">
      {/* Internal tab bar */}
      <div className="bg-white border-b flex items-center gap-0 px-3 pt-2">
        {tabs.map((t) => (
          <button
            key={t.id}
            onClick={() => setActiveTab(t.id)}
            className={[
              'flex items-center gap-1.5 px-4 py-1.5 text-xs font-medium rounded-t border border-b-0 mr-0.5 transition-colors',
              activeTab === t.id
                ? 'bg-amber-50 border-amber-300 text-amber-700'
                : 'bg-slate-100 border-slate-200 text-slate-500 hover:bg-white hover:text-slate-700',
            ].join(' ')}
          >
            <t.icon className="h-3.5 w-3.5" />
            {t.label}
          </button>
        ))}

        {activeTab === 'invoices' && (
          <Button
            size="sm"
            className="ml-auto mb-1 h-7 text-xs bg-amber-600 hover:bg-amber-700"
            onClick={() => setShowBillingDialog(true)}
          >
            <ReceiptText className="h-3.5 w-3.5 mr-1" />
            Tạo hóa đơn
          </Button>
        )}
      </div>

      {/* Tab content */}
      {activeTab === 'invoices' && (
        <div className="flex-1 flex flex-col overflow-hidden">
          {/* Filter row */}
          <div className="bg-white border-b px-3 py-2 flex items-end gap-2 flex-wrap">
            <div className="space-y-0.5">
              <Label className="text-[10px] text-slate-500">Trạng thái</Label>
              <Select value={filterStatus} onValueChange={setFilterStatus}>
                <SelectTrigger className="h-7 text-xs w-36">
                  <SelectValue placeholder="Tất cả" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all" className="text-xs">Tất cả</SelectItem>
                  <SelectItem value="ChuaThanhToan" className="text-xs">Chưa thanh toán</SelectItem>
                  <SelectItem value="DaThanhToan" className="text-xs">Đã thanh toán</SelectItem>
                  <SelectItem value="No" className="text-xs">Nợ</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-0.5">
              <Label className="text-[10px] text-slate-500">Từ ngày</Label>
              <Input
                type="date"
                value={filterFrom}
                onChange={(e) => setFilterFrom(e.target.value)}
                className="h-7 text-xs w-36"
              />
            </div>
            <div className="space-y-0.5">
              <Label className="text-[10px] text-slate-500">Đến ngày</Label>
              <Input
                type="date"
                value={filterTo}
                onChange={(e) => setFilterTo(e.target.value)}
                className="h-7 text-xs w-36"
              />
            </div>
            <Button
              size="sm"
              className="h-7 text-xs"
              onClick={() =>
                setAppliedFilter({
                  trangThai: filterStatus,
                  tuNgay: filterFrom,
                  denNgay: filterTo,
                })
              }
            >
              Lọc
            </Button>
            <Button
              size="sm"
              variant="outline"
              className="h-7 text-xs"
              onClick={() => refetch()}
            >
              <RefreshCw className="h-3 w-3" />
            </Button>
          </div>

          {/* Invoice table */}
          <div className="flex-1 overflow-auto">
            {isLoading ? (
              <div className="h-full flex items-center justify-center text-slate-400">
                <Loader2 className="h-5 w-5 animate-spin mr-2" />
                <span className="text-sm">Đang tải...</span>
              </div>
            ) : !data?.items.length ? (
              <div className="h-full flex flex-col items-center justify-center text-slate-400 gap-2">
                <Receipt className="h-10 w-10 opacity-20" />
                <p className="text-sm">Chưa có hóa đơn nào</p>
                <Button
                  size="sm"
                  variant="outline"
                  className="text-xs mt-1"
                  onClick={() => setShowBillingDialog(true)}
                >
                  Tạo hóa đơn mới
                </Button>
              </div>
            ) : (
              <table className="w-full text-xs">
                <thead className="sticky top-0 bg-slate-100 border-b z-10">
                  <tr>
                    <th className="text-left px-4 py-2.5 font-semibold text-slate-600">Mã HĐ</th>
                    <th className="text-left px-3 py-2.5 font-semibold text-slate-600">Bệnh nhân</th>
                    <th className="text-right px-3 py-2.5 font-semibold text-slate-600">Phải thu</th>
                    <th className="text-right px-3 py-2.5 font-semibold text-slate-600">Đã thu</th>
                    <th className="text-right px-3 py-2.5 font-semibold text-slate-600">Còn lại</th>
                    <th className="text-center px-3 py-2.5 font-semibold text-slate-600">PT</th>
                    <th className="text-center px-3 py-2.5 font-semibold text-slate-600">Ngày</th>
                    <th className="text-center px-3 py-2.5 font-semibold text-slate-600">TT</th>
                    <th className="px-3 py-2.5" />
                  </tr>
                </thead>
                <tbody>
                  {data.items.map((inv) => {
                    const cfg = TRANG_THAI_CFG[inv.trangThai]
                    const isSelected = selectedInvoice?.maTT === inv.maTT

                    return (
                      <tr
                        key={inv.maTT}
                        onClick={() =>
                          setSelectedInvoice(isSelected ? null : inv)
                        }
                        className={[
                          'cursor-pointer border-b transition-colors',
                          isSelected
                            ? 'bg-amber-50'
                            : 'hover:bg-slate-50',
                        ].join(' ')}
                      >
                        <td className="px-4 py-2.5 font-mono text-slate-600">{inv.maTT}</td>
                        <td className="px-3 py-2.5">
                          <p className="font-medium text-slate-800">
                            {inv.phieuKham?.benhNhan?.hoTen ?? '—'}
                          </p>
                          <p className="text-slate-400">
                            {inv.phieuKham?.benhNhan?.soDienThoai ?? ''}
                          </p>
                        </td>
                        <td className="px-3 py-2.5 text-right font-medium text-slate-700">
                          {fmt(inv.thanhTienThuc)}
                        </td>
                        <td className="px-3 py-2.5 text-right text-green-700 font-semibold">
                          {fmt(inv.daThanhToan)}
                        </td>
                        <td className="px-3 py-2.5 text-right font-semibold">
                          <span className={inv.conLai > 0 ? 'text-red-600' : 'text-slate-400'}>
                            {fmt(inv.conLai)}
                          </span>
                        </td>
                        <td className="px-3 py-2.5 text-center text-slate-500">
                          {PHUONG_THUC_LABELS[inv.phuongThuc] ?? inv.phuongThuc}
                        </td>
                        <td className="px-3 py-2.5 text-center text-slate-500">
                          {format(new Date(inv.ngayThanhToan), 'dd/MM/yyyy')}
                        </td>
                        <td className="px-3 py-2.5 text-center">
                          <Badge variant="outline" className={`text-[10px] ${cfg?.cls}`}>
                            {cfg?.label}
                          </Badge>
                        </td>
                        <td className="px-3 py-2.5 text-center">
                          {inv.trangThai === 'No' && inv.congNo && (
                            <Button
                              size="sm"
                              variant="outline"
                              className="h-6 text-[11px] px-2 border-amber-300 text-amber-700 hover:bg-amber-50"
                              onClick={(e) => {
                                e.stopPropagation()
                                setActiveTab('debts')
                              }}
                            >
                              <CreditCard className="h-3 w-3 mr-0.5" />
                              Thu nợ
                            </Button>
                          )}
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            )}
          </div>

          {/* Footer */}
          {data && (
            <div className="border-t bg-white px-4 py-2 flex items-center justify-between text-xs text-slate-500">
              <span>{data.total} hóa đơn</span>
              <div className="flex gap-4">
                <span>
                  Đã thu:{' '}
                  <strong className="text-green-600">
                    {fmt(data.items.reduce((s, i) => s + i.daThanhToan, 0))}
                  </strong>
                </span>
                <span>
                  Còn nợ:{' '}
                  <strong className="text-red-600">
                    {fmt(data.items.reduce((s, i) => s + i.conLai, 0))}
                  </strong>
                </span>
              </div>
            </div>
          )}
        </div>
      )}

      {activeTab === 'debts' && (
        <div className="flex-1 overflow-hidden">
          <DebtManagementView />
        </div>
      )}

      {activeTab === 'revenue' && (
        <div className="flex-1 overflow-hidden">
          <RevenueDashboardView />
        </div>
      )}

      {/* Billing dialog */}
      <Dialog open={showBillingDialog} onOpenChange={setShowBillingDialog}>
        <DialogContent className="max-w-4xl h-[85vh] flex flex-col p-0">
          <DialogHeader className="px-4 pt-4 pb-0 shrink-0">
            <DialogTitle className="flex items-center gap-2 text-base">
              <ReceiptText className="h-4 w-4 text-amber-600" />
              Tạo hóa đơn thanh toán
            </DialogTitle>
          </DialogHeader>
          <div className="flex-1 overflow-hidden">
            <BillingView
              onSuccess={(maTT) => {
                setShowBillingDialog(false)
              }}
            />
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
