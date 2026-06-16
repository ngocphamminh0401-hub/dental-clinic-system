'use client'

import { useEffect, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  Loader2,
  Receipt,
  CreditCard,
  RefreshCw,
  Plus,
  Pencil,
  Trash2,
} from 'lucide-react'
import { format } from 'date-fns'
import { financeApi } from '@/lib/api'
import { useWorkspaceStore } from '@/store/workspace.store'
import type { KhoanChiItem, PhuongThucThanhToan, ThanhToanItem } from '@/types/finance'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { useToast } from '@/components/ui/use-toast'
import { DebtManagementView } from './DebtManagementView'
import { RevenueDashboardView } from './RevenueDashboardView'
import { FinanceDashboard } from './FinanceDashboard'
import { InvoiceFormDialog } from './InvoiceFormDialog'
import { PaymentFormDialog } from './PaymentFormDialog'
import { DeleteInvoiceDialog } from './DeleteInvoiceDialog'

// Hardcoded demo staff ID — in production this comes from auth context
const STAFF_ID_DEMO = 'NV001'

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

type Tab = 'invoices' | 'debts' | 'revenue' | 'expenses'

interface Props {
  tab?: { params?: Record<string, unknown> }
}

const emptyExpenseForm = () => ({
  maKhoanChi: '',
  soTien: 0,
  phuongThuc: 'TienMat' as PhuongThucThanhToan,
  ngay: new Date().toISOString().split('T')[0],
  hoaDonChungTu: '',
  ghiChu: '',
})

export function InvoiceListView({ tab }: Props) {
  const [activeTab, setActiveTab] = useState<Tab>('invoices')
  const [selectedInvoice, setSelectedInvoice] = useState<ThanhToanItem | null>(null)
  const [showInvoiceForm, setShowInvoiceForm] = useState(false)
  const [editingInvoice, setEditingInvoice] = useState<ThanhToanItem | null>(null)
  const [showPaymentForm, setShowPaymentForm] = useState(false)
  const [paymentInvoice, setPaymentInvoice] = useState<ThanhToanItem | null>(null)
  const [showDeleteDialog, setShowDeleteDialog] = useState(false)
  const [deletingInvoice, setDeletingInvoice] = useState<ThanhToanItem | null>(null)

  const { toast } = useToast()
  const qc = useQueryClient()
  const { pendingAction, clearAction, activeModuleId, setSelectionCount } = useWorkspaceStore()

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

  // Expense (Phiếu chi) state
  const [expenseFilterFrom, setExpenseFilterFrom] = useState('')
  const [expenseFilterTo, setExpenseFilterTo] = useState('')
  const [expenseAppliedFilter, setExpenseAppliedFilter] = useState({ tuNgay: '', denNgay: '' })
  const [showExpenseDialog, setShowExpenseDialog] = useState(false)
  const [editingExpense, setEditingExpense] = useState<KhoanChiItem | null>(null)
  const [expForm, setExpForm] = useState(emptyExpenseForm())

  const { data: expenseCategories } = useQuery({
    queryKey: ['expense-categories'],
    queryFn: () => financeApi.listExpenseCategories(),
    enabled: activeTab === 'expenses',
  })

  const { data: expenseData, isLoading: expensesLoading, refetch: refetchExpenses } = useQuery({
    queryKey: ['expenses', expenseAppliedFilter],
    queryFn: () =>
      financeApi.listExpenses({
        tuNgay: expenseAppliedFilter.tuNgay || undefined,
        denNgay: expenseAppliedFilter.denNgay || undefined,
        limit: 50,
      }),
    enabled: activeTab === 'expenses',
  })

  const createExpenseMutation = useMutation({
    mutationFn: financeApi.createExpense,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['expenses'] })
      toast({ title: 'Đã thêm phiếu chi' })
      setShowExpenseDialog(false)
    },
    onError: (e: Error) => toast({ title: 'Lỗi', description: e.message }),
  })

  const updateExpenseMutation = useMutation({
    mutationFn: ({ maKC, payload }: { maKC: number; payload: Parameters<typeof financeApi.updateExpense>[1] }) =>
      financeApi.updateExpense(maKC, payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['expenses'] })
      toast({ title: 'Đã cập nhật phiếu chi' })
      setShowExpenseDialog(false)
    },
    onError: (e: Error) => toast({ title: 'Lỗi', description: e.message }),
  })

  const deleteExpenseMutation = useMutation({
    mutationFn: financeApi.deleteExpense,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['expenses'] })
      toast({ title: 'Đã xóa phiếu chi' })
    },
    onError: (e: Error) => toast({ title: 'Lỗi', description: e.message }),
  })

  const openAddExpense = () => {
    setEditingExpense(null)
    setExpForm({ ...emptyExpenseForm(), maKhoanChi: expenseCategories?.[0]?.maKhoanChi ?? '' })
    setShowExpenseDialog(true)
  }

  const openEditExpense = (item: KhoanChiItem) => {
    setEditingExpense(item)
    setExpForm({
      maKhoanChi: item.maKhoanChi,
      soTien: item.soTien,
      phuongThuc: item.phuongThuc,
      ngay: item.ngay.split('T')[0],
      hoaDonChungTu: item.hoaDonChungTu ?? '',
      ghiChu: item.ghiChu ?? '',
    })
    setShowExpenseDialog(true)
  }

  const handleSaveExpense = () => {
    if (!expForm.maKhoanChi || expForm.soTien <= 0 || !expForm.ngay) return
    const payload = {
      maKhoanChi: expForm.maKhoanChi,
      maNV: STAFF_ID_DEMO,
      soTien: expForm.soTien,
      phuongThuc: expForm.phuongThuc,
      ngay: expForm.ngay,
      hoaDonChungTu: expForm.hoaDonChungTu || undefined,
      ghiChu: expForm.ghiChu || undefined,
    }
    if (editingExpense) {
      updateExpenseMutation.mutate({ maKC: editingExpense.maKC, payload })
    } else {
      createExpenseMutation.mutate(payload)
    }
  }

  const handleDeleteExpense = (item: KhoanChiItem) => {
    if (!window.confirm(`Xóa phiếu chi #${item.maKC}?`)) return
    deleteExpenseMutation.mutate(item.maKC)
  }

  // ── Toolbar action handler ────────────────────────────────────────────────
  useEffect(() => {
    if (!pendingAction || activeModuleId !== 'finance') return
    clearAction()

    switch (pendingAction) {
      case 'add':
        setEditingInvoice(null)
        setShowInvoiceForm(true)
        break
      case 'edit':
        if (!selectedInvoice) break
        setEditingInvoice(selectedInvoice)
        setShowInvoiceForm(true)
        break
      case 'delete':
        if (!selectedInvoice) break
        setDeletingInvoice(selectedInvoice)
        setShowDeleteDialog(true)
        break
      case 'pay':
        if (!selectedInvoice) break
        if (selectedInvoice.trangThai === 'DaThanhToan') {
          toast({ title: 'Hóa đơn đã thanh toán đầy đủ' })
          break
        }
        setPaymentInvoice(selectedInvoice)
        setShowPaymentForm(true)
        break
      case 'invoices':
        setActiveTab('invoices')
        break
      case 'debt':
        setActiveTab('debts')
        break
      case 'revenue':
        setActiveTab('revenue')
        break
      case 'expenses':
        setActiveTab('expenses')
        break
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pendingAction])

  return (
    <div className="h-full flex flex-col">
      {/* Tab content */}
      {activeTab === 'invoices' && (
        <div className="flex-1 flex flex-col overflow-hidden">
          <FinanceDashboard />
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
                  onClick={() => {
                    setEditingInvoice(null)
                    setShowInvoiceForm(true)
                  }}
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
                        onClick={() => {
                          const next = isSelected ? null : inv
                          setSelectedInvoice(next)
                          setSelectionCount(next ? 1 : 0)
                        }}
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
                          <div className="flex items-center justify-center gap-1">
                            {inv.trangThai !== 'DaThanhToan' && (
                              <Button
                                size="sm"
                                variant="outline"
                                className="h-6 text-[11px] px-2 border-amber-300 text-amber-700 hover:bg-amber-50"
                                onClick={(e) => {
                                  e.stopPropagation()
                                  setPaymentInvoice(inv)
                                  setShowPaymentForm(true)
                                }}
                              >
                                <CreditCard className="h-3 w-3 mr-0.5" />
                                Thu tiền
                              </Button>
                            )}
                            <Button
                              size="sm"
                              variant="ghost"
                              className="h-6 w-6 p-0 text-slate-500 hover:text-amber-700"
                              onClick={(e) => {
                                e.stopPropagation()
                                setEditingInvoice(inv)
                                setShowInvoiceForm(true)
                              }}
                            >
                              <Pencil className="h-3.5 w-3.5" />
                            </Button>
                            <Button
                              size="sm"
                              variant="ghost"
                              className="h-6 w-6 p-0 text-slate-500 hover:text-red-600"
                              onClick={(e) => {
                                e.stopPropagation()
                                setDeletingInvoice(inv)
                                setShowDeleteDialog(true)
                              }}
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </Button>
                          </div>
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

      {activeTab === 'expenses' && (
        <div className="flex-1 flex flex-col overflow-hidden">
          {/* Filter row */}
          <div className="bg-white border-b px-3 py-2 flex items-end gap-2 flex-wrap">
            <div className="space-y-0.5">
              <Label className="text-[10px] text-slate-500">Từ ngày</Label>
              <Input
                type="date"
                value={expenseFilterFrom}
                onChange={(e) => setExpenseFilterFrom(e.target.value)}
                className="h-7 text-xs w-36"
              />
            </div>
            <div className="space-y-0.5">
              <Label className="text-[10px] text-slate-500">Đến ngày</Label>
              <Input
                type="date"
                value={expenseFilterTo}
                onChange={(e) => setExpenseFilterTo(e.target.value)}
                className="h-7 text-xs w-36"
              />
            </div>
            <Button
              size="sm"
              className="h-7 text-xs"
              onClick={() =>
                setExpenseAppliedFilter({ tuNgay: expenseFilterFrom, denNgay: expenseFilterTo })
              }
            >
              Lọc
            </Button>
            <Button
              size="sm"
              variant="outline"
              className="h-7 text-xs"
              onClick={() => refetchExpenses()}
            >
              <RefreshCw className="h-3 w-3" />
            </Button>
            <Button
              size="sm"
              className="ml-auto h-7 text-xs bg-amber-600 hover:bg-amber-700"
              onClick={openAddExpense}
            >
              <Plus className="h-3.5 w-3.5 mr-1" />
              Thêm phiếu chi
            </Button>
          </div>

          {/* Expense table */}
          <div className="flex-1 overflow-auto">
            {expensesLoading ? (
              <div className="h-full flex items-center justify-center text-slate-400">
                <Loader2 className="h-5 w-5 animate-spin mr-2" />
                <span className="text-sm">Đang tải...</span>
              </div>
            ) : !expenseData?.items.length ? (
              <div className="h-full flex flex-col items-center justify-center text-slate-400 gap-2">
                <Receipt className="h-10 w-10 opacity-20" />
                <p className="text-sm">Chưa có phiếu chi nào</p>
                <Button size="sm" variant="outline" className="text-xs mt-1" onClick={openAddExpense}>
                  Thêm phiếu chi
                </Button>
              </div>
            ) : (
              <table className="w-full text-xs">
                <thead className="sticky top-0 bg-slate-100 border-b z-10">
                  <tr>
                    <th className="text-left px-4 py-2.5 font-semibold text-slate-600">Mã</th>
                    <th className="text-left px-3 py-2.5 font-semibold text-slate-600">Khoản chi</th>
                    <th className="text-right px-3 py-2.5 font-semibold text-slate-600">Số tiền</th>
                    <th className="text-center px-3 py-2.5 font-semibold text-slate-600">PT</th>
                    <th className="text-center px-3 py-2.5 font-semibold text-slate-600">Ngày</th>
                    <th className="text-left px-3 py-2.5 font-semibold text-slate-600">Chứng từ</th>
                    <th className="text-left px-3 py-2.5 font-semibold text-slate-600">Người lập</th>
                    <th className="px-3 py-2.5" />
                  </tr>
                </thead>
                <tbody>
                  {expenseData.items.map((kc) => (
                    <tr key={kc.maKC} className="border-b hover:bg-slate-50 transition-colors">
                      <td className="px-4 py-2.5 font-mono text-slate-600">KC{kc.maKC}</td>
                      <td className="px-3 py-2.5 text-slate-700">
                        {kc.danhMucKhoanChi?.tenKhoanChi ?? kc.maKhoanChi}
                      </td>
                      <td className="px-3 py-2.5 text-right font-semibold text-red-600">
                        {fmt(kc.soTien)}
                      </td>
                      <td className="px-3 py-2.5 text-center text-slate-500">
                        {PHUONG_THUC_LABELS[kc.phuongThuc] ?? kc.phuongThuc}
                      </td>
                      <td className="px-3 py-2.5 text-center text-slate-500">
                        {format(new Date(kc.ngay), 'dd/MM/yyyy')}
                      </td>
                      <td className="px-3 py-2.5 text-slate-500">{kc.hoaDonChungTu ?? '—'}</td>
                      <td className="px-3 py-2.5 text-slate-500">{kc.nhanVien?.hoTen ?? '—'}</td>
                      <td className="px-3 py-2.5">
                        <div className="flex items-center justify-end gap-1">
                          <Button
                            size="sm"
                            variant="ghost"
                            className="h-6 w-6 p-0 text-slate-500 hover:text-amber-700"
                            onClick={() => openEditExpense(kc)}
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            className="h-6 w-6 p-0 text-slate-500 hover:text-red-600"
                            onClick={() => handleDeleteExpense(kc)}
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>

          {/* Footer */}
          {expenseData && (
            <div className="border-t bg-white px-4 py-2 flex items-center justify-between text-xs text-slate-500">
              <span>{expenseData.total} phiếu chi</span>
              <span>
                Tổng chi:{' '}
                <strong className="text-red-600">
                  {fmt(expenseData.items.reduce((s, i) => s + i.soTien, 0))}
                </strong>
              </span>
            </div>
          )}
        </div>
      )}

      <InvoiceFormDialog
        open={showInvoiceForm}
        onOpenChange={setShowInvoiceForm}
        invoice={editingInvoice}
        onSaved={(inv, collectNow) => {
          setSelectedInvoice(null)
          setSelectionCount(0)
          if (collectNow) {
            setPaymentInvoice(inv)
            setShowPaymentForm(true)
          }
        }}
      />

      <PaymentFormDialog
        open={showPaymentForm}
        onOpenChange={setShowPaymentForm}
        invoice={paymentInvoice}
        onSuccess={() => {
          setSelectedInvoice(null)
          setSelectionCount(0)
          toast({ title: 'Thu tiền thành công' })
        }}
      />

      <DeleteInvoiceDialog
        open={showDeleteDialog}
        onOpenChange={setShowDeleteDialog}
        invoice={deletingInvoice}
        onDeleted={() => {
          setSelectedInvoice(null)
          setSelectionCount(0)
          toast({ title: 'Đã xóa hóa đơn' })
        }}
      />

      {/* Expense (Phiếu chi) dialog */}
      <Dialog open={showExpenseDialog} onOpenChange={setShowExpenseDialog}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-base">
              <Receipt className="h-4 w-4 text-amber-600" />
              {editingExpense ? 'Cập nhật phiếu chi' : 'Thêm phiếu chi'}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-3 py-1">
            <div className="space-y-1">
              <Label className="text-xs">Khoản chi</Label>
              <Select
                value={expForm.maKhoanChi}
                onValueChange={(v) => setExpForm((f) => ({ ...f, maKhoanChi: v }))}
              >
                <SelectTrigger className="h-8 text-xs">
                  <SelectValue placeholder="Chọn khoản chi" />
                </SelectTrigger>
                <SelectContent>
                  {expenseCategories?.map((c) => (
                    <SelectItem key={c.maKhoanChi} value={c.maKhoanChi} className="text-xs">
                      {c.tenKhoanChi}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label className="text-xs">Số tiền</Label>
                <Input
                  type="number"
                  min={0}
                  value={expForm.soTien}
                  onChange={(e) => setExpForm((f) => ({ ...f, soTien: Number(e.target.value) }))}
                  className="h-8 text-xs"
                />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">Phương thức</Label>
                <Select
                  value={expForm.phuongThuc}
                  onValueChange={(v) => setExpForm((f) => ({ ...f, phuongThuc: v as PhuongThucThanhToan }))}
                >
                  <SelectTrigger className="h-8 text-xs">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(PHUONG_THUC_LABELS).map(([k, label]) => (
                      <SelectItem key={k} value={k} className="text-xs">
                        {label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label className="text-xs">Ngày chi</Label>
                <Input
                  type="date"
                  value={expForm.ngay}
                  onChange={(e) => setExpForm((f) => ({ ...f, ngay: e.target.value }))}
                  className="h-8 text-xs"
                />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">Số chứng từ</Label>
                <Input
                  value={expForm.hoaDonChungTu}
                  onChange={(e) => setExpForm((f) => ({ ...f, hoaDonChungTu: e.target.value }))}
                  className="h-8 text-xs"
                  placeholder="Hóa đơn / chứng từ"
                />
              </div>
            </div>
            <div className="space-y-1">
              <Label className="text-xs">Ghi chú</Label>
              <Input
                value={expForm.ghiChu}
                onChange={(e) => setExpForm((f) => ({ ...f, ghiChu: e.target.value }))}
                className="h-8 text-xs"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" size="sm" onClick={() => setShowExpenseDialog(false)}>
              Hủy
            </Button>
            <Button
              size="sm"
              className="bg-amber-600 hover:bg-amber-700"
              onClick={handleSaveExpense}
              disabled={
                !expForm.maKhoanChi ||
                expForm.soTien <= 0 ||
                createExpenseMutation.isPending ||
                updateExpenseMutation.isPending
              }
            >
              {editingExpense ? 'Cập nhật' : 'Thêm'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
