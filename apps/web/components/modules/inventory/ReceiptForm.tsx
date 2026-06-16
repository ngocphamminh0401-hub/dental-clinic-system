'use client'

import {
  useState,
  useRef,
  useCallback,
  KeyboardEvent,
  ChangeEvent,
} from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  Plus,
  Trash2,
  Loader2,
  CheckCircle2,
  AlertCircle,
  PackageOpen,
  CreditCard,
  Building2,
  BookOpen,
} from 'lucide-react'
import { inventoryApi } from '@/lib/api'
import { useAuthStore } from '@/store/auth.store'
import { SupplyComboCell } from './SupplyComboCell'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { cn } from '@/lib/utils'
import type { HinhThucThanhToan, PhuongThucThanhToan } from '@/types/inventory'

const fmt = (n: number) =>
  new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(n)

const autoInvoiceNo = () => {
  const d = new Date()
  const date = `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}`
  const rand = Math.floor(Math.random() * 9999).toString().padStart(4, '0')
  return `HD-${date}-${rand}`
}

const HTTT_OPTIONS: { value: HinhThucThanhToan; label: string; icon: React.ElementType; desc: string }[] = [
  { value: 'toanBo', label: 'Thanh toán toàn bộ', icon: CreditCard, desc: 'Ghi chi phí toàn bộ giá trị phiếu' },
  { value: 'motPhan', label: 'Thanh toán một phần', icon: BookOpen, desc: 'Trả một phần, còn lại ghi nợ NCC' },
  { value: 'ghiNo', label: 'Ghi nợ NCC', icon: Building2, desc: 'Toàn bộ giá trị ghi vào dư nợ NCC' },
]

interface DetailRow {
  id: number
  maVT: string
  tenVT: string
  donViTinh: string
  soLuong: string
  donGia: string
  hanSuDung: string
}

let _rowId = 0
const newRow = (): DetailRow => ({
  id: ++_rowId,
  maVT: '',
  tenVT: '',
  donViTinh: '',
  soLuong: '',
  donGia: '',
  hanSuDung: '',
})

const COLS = ['soLuong', 'donGia', 'hanSuDung'] as const
type ColKey = typeof COLS[number]

export function ReceiptForm() {
  const qc = useQueryClient()
  const user = useAuthStore((s) => s.user)

  // Header fields
  const [maNCC, setMaNCC] = useState('none')
  const [ngayNhap, setNgayNhap] = useState(new Date().toISOString().split('T')[0])
  const [soHoaDon, setSoHoaDon] = useState(autoInvoiceNo)
  const [ghiChu, setGhiChu] = useState('')

  // Payment fields
  const [hinhThuc, setHinhThuc] = useState<HinhThucThanhToan | 'none'>('none')
  const [soTienThanhToan, setSoTienThanhToan] = useState('')
  const [phuongThuc, setPhuongThuc] = useState<PhuongThucThanhToan>('TienMat')

  // Detail rows
  const [rows, setRows] = useState<DetailRow[]>([newRow()])

  // Ref grid: refs[rowIndex][colIndex] → input element
  const cellRefs = useRef<Array<Array<HTMLInputElement | null>>>([[]])

  const ensureRefRow = (rowIdx: number) => {
    if (!cellRefs.current[rowIdx]) {
      cellRefs.current[rowIdx] = []
    }
  }

  const setCellRef = (rowIdx: number, colIdx: number) => (el: HTMLInputElement | null) => {
    ensureRefRow(rowIdx)
    cellRefs.current[rowIdx][colIdx] = el
  }

  const focusCell = useCallback((rowIdx: number, colIdx: number) => {
    setTimeout(() => {
      cellRefs.current[rowIdx]?.[colIdx]?.focus()
    }, 0)
  }, [])

  const addRow = useCallback(() => {
    setRows((prev) => {
      const next = [...prev, newRow()]
      const newIdx = next.length - 1
      ensureRefRow(newIdx)
      focusCell(newIdx, 0)
      return next
    })
  }, [focusCell])

  const removeRow = (id: number) => {
    setRows((prev) => (prev.length > 1 ? prev.filter((r) => r.id !== id) : prev))
  }

  const updateRow = (id: number, field: keyof DetailRow, value: string) => {
    setRows((prev) =>
      prev.map((r) => (r.id === id ? { ...r, [field]: value } : r)),
    )
  }

  const updateRowFromSupply = (rowId: number, s: { maVT: string; tenVT: string; donViTinh: string; giaNhap: number }) => {
    setRows((prev) =>
      prev.map((r) =>
        r.id === rowId
          ? { ...r, maVT: s.maVT, tenVT: s.tenVT, donViTinh: s.donViTinh, donGia: String(s.giaNhap) }
          : r,
      ),
    )
    // Move focus to soLuong (col 0 in COLS array)
    const rowIdx = rows.findIndex((r) => r.id === rowId)
    if (rowIdx >= 0) focusCell(rowIdx, 0)
  }

  // Keyboard navigation: Enter/Tab moves to next cell; Enter on last col adds row
  const handleCellKeyDown = (
    e: KeyboardEvent<HTMLInputElement>,
    rowIdx: number,
    colIdx: number,
  ) => {
    if (e.key === 'Enter') {
      e.preventDefault()
      if (colIdx < COLS.length - 1) {
        focusCell(rowIdx, colIdx + 1)
      } else if (rowIdx === rows.length - 1) {
        addRow()
      } else {
        focusCell(rowIdx + 1, 0)
      }
    }
  }

  // Suppliers for dropdown
  const { data: suppliers } = useQuery({
    queryKey: ['inventory-suppliers'],
    queryFn: () => inventoryApi.listSuppliers(),
  })

  // Calculated totals
  const tongGiaTri = rows.reduce((sum, row) => {
    const qty = parseFloat(row.soLuong) || 0
    const price = parseFloat(row.donGia) || 0
    return sum + qty * price
  }, 0)

  const mutation = useMutation({
    mutationFn: () => {
      const validRows = rows.filter((r) => r.maVT.trim() && r.soLuong && r.donGia)
      const resolvedNCC = maNCC === 'none' ? undefined : maNCC
      const resolvedHinh = hinhThuc === 'none' ? undefined : hinhThuc
      return inventoryApi.createReceipt({
        maNV: user?.maNV ?? 'NV001',
        maNCC: resolvedNCC,
        ngayNhap,
        soHoaDon: soHoaDon || undefined,
        ghiChu: ghiChu || undefined,
        chiTiet: validRows.map((r) => ({
          maVT: r.maVT.trim().toUpperCase(),
          soLuong: parseInt(r.soLuong),
          donGia: parseFloat(r.donGia),
          hanSuDung: r.hanSuDung || undefined,
        })),
        hinhThucThanhToan: resolvedHinh,
        soTienThanhToan: resolvedHinh === 'motPhan' ? parseFloat(soTienThanhToan) || undefined : undefined,
        phuongThuc: resolvedHinh && resolvedHinh !== 'ghiNo' ? phuongThuc : undefined,
      })
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['inventory-supplies'] })
      qc.invalidateQueries({ queryKey: ['inventory-stats'] })
      qc.invalidateQueries({ queryKey: ['inventory-receipts'] })
      qc.invalidateQueries({ queryKey: ['inventory-suppliers-debt'] })
      qc.invalidateQueries({ queryKey: ['inventory-monthly-stats'] })
      // Reset form
      setMaNCC('none')
      setSoHoaDon(autoInvoiceNo())
      setGhiChu('')
      setHinhThuc('none')
      setSoTienThanhToan('')
      setPhuongThuc('TienMat')
      setRows([newRow()])
      cellRefs.current = [[]]
    },
  })

  const validRowCount = rows.filter((r) => r.maVT.trim() && r.soLuong && r.donGia).length
  const canSubmit = validRowCount > 0

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="bg-white border-b px-4 py-3 flex items-center gap-2">
        <PackageOpen className="h-4 w-4 text-orange-600" />
        <span className="text-sm font-semibold text-slate-700">Lập phiếu nhập kho</span>
        <span className="text-xs text-slate-400 ml-1">
          (dùng Enter để di chuyển ô, Enter ở ô cuối thêm dòng mới)
        </span>
      </div>

      {/* Success/Error banner */}
      {mutation.isSuccess && (
        <div className="mx-4 mt-3 p-3 rounded-md bg-green-50 border border-green-200 text-green-700 text-xs flex items-center gap-2">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          Lập phiếu nhập kho thành công! Mã phiếu:{' '}
          <strong>{(mutation.data as any)?.maNK}</strong>
        </div>
      )}
      {mutation.isError && (
        <div className="mx-4 mt-3 p-3 rounded-md bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2">
          <AlertCircle className="h-4 w-4 shrink-0" />
          {(mutation.error as Error).message}
        </div>
      )}

      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {/* ── Master section (header fields) ── */}
        <div className="bg-white rounded-lg border p-4">
          <p className="text-[10px] font-semibold text-slate-500 uppercase tracking-wide mb-3">
            Thông tin phiếu
          </p>
          <div className="grid grid-cols-4 gap-3">
            <div className="space-y-1">
              <Label className="text-xs">Nhà cung cấp</Label>
              <Select value={maNCC} onValueChange={setMaNCC}>
                <SelectTrigger className="h-8 text-xs">
                  <SelectValue placeholder="Chọn NCC..." />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none" className="text-xs">Không chọn</SelectItem>
                  {suppliers?.map((s) => (
                    <SelectItem key={s.maNCC} value={s.maNCC} className="text-xs">
                      {s.tenNCC}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1">
              <Label className="text-xs">Ngày nhập</Label>
              <Input
                type="date"
                value={ngayNhap}
                onChange={(e) => setNgayNhap(e.target.value)}
                className="h-8 text-xs"
              />
            </div>

            <div className="space-y-1">
              <Label className="text-xs">Số hóa đơn</Label>
              <Input
                value={soHoaDon}
                onChange={(e) => setSoHoaDon(e.target.value)}
                placeholder="HD-..."
                className="h-8 text-xs"
              />
            </div>

            <div className="space-y-1">
              <Label className="text-xs">Ghi chú</Label>
              <Input
                value={ghiChu}
                onChange={(e) => setGhiChu(e.target.value)}
                placeholder="Tuỳ chọn..."
                className="h-8 text-xs"
              />
            </div>
          </div>
        </div>

        {/* ── Detail section (line items) ── */}
        <div className="bg-white rounded-lg border">
          <div className="flex items-center justify-between px-4 py-2.5 border-b">
            <p className="text-[10px] font-semibold text-slate-500 uppercase tracking-wide">
              Chi tiết hàng nhập ({validRowCount} dòng hợp lệ)
            </p>
            <Button
              size="sm"
              variant="outline"
              onClick={addRow}
              className="h-7 text-xs gap-1.5"
            >
              <Plus className="h-3.5 w-3.5" />
              Thêm dòng
            </Button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead className="bg-slate-50 border-b">
                <tr>
                  <th className="text-center px-2 py-2.5 font-semibold text-slate-500 w-8">#</th>
                  <th className="text-left px-2 py-2.5 font-semibold text-slate-500 w-28">
                    Mã VT
                  </th>
                  <th className="text-left px-2 py-2.5 font-semibold text-slate-500">
                    Tên hàng <span className="text-red-400">*</span>
                  </th>
                  <th className="text-right px-2 py-2.5 font-semibold text-slate-500 w-20">
                    Số lượng <span className="text-red-400">*</span>
                  </th>
                  <th className="text-right px-2 py-2.5 font-semibold text-slate-500 w-28">
                    Đơn giá <span className="text-red-400">*</span>
                  </th>
                  <th className="text-right px-2 py-2.5 font-semibold text-slate-500 w-24">
                    Thành tiền
                  </th>
                  <th className="text-center px-2 py-2.5 font-semibold text-slate-500 w-28">
                    Hạn sử dụng
                  </th>
                  <th className="w-8" />
                </tr>
              </thead>
              <tbody>
                {rows.map((row, rowIdx) => {
                  const qty = parseFloat(row.soLuong) || 0
                  const price = parseFloat(row.donGia) || 0
                  const thanhTien = qty * price
                  const isValid = row.maVT.trim() && row.soLuong && row.donGia

                  return (
                    <tr
                      key={row.id}
                      className={cn('border-b', isValid ? 'bg-white' : 'bg-slate-50/50')}
                    >
                      <td className="px-2 py-1 text-center text-slate-400 select-none">{rowIdx + 1}</td>

                      {/* Mã VT — auto-fill from combobox, still manually editable */}
                      <td className="px-1 py-1">
                        <input
                          value={row.maVT}
                          onChange={(e: ChangeEvent<HTMLInputElement>) =>
                            updateRow(row.id, 'maVT', e.target.value.toUpperCase())
                          }
                          placeholder="VT001"
                          className={cn(
                            'w-full h-7 px-2 rounded border text-xs font-mono bg-white',
                            'border-slate-200 focus:border-orange-400 focus:outline-none focus:ring-1 focus:ring-orange-300',
                            'placeholder:text-slate-300',
                          )}
                        />
                      </td>

                      {/* Tên hàng — combobox */}
                      <td className="px-1 py-1 min-w-[180px]">
                        <SupplyComboCell
                          tenVT={row.tenVT}
                          onSelect={(s) => updateRowFromSupply(row.id, s)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') { e.preventDefault(); focusCell(rowIdx, 0) }
                          }}
                        />
                        {row.donViTinh && (
                          <span className="text-[10px] text-slate-400 pl-1">{row.donViTinh}</span>
                        )}
                      </td>

                      {/* Số lượng */}
                      <td className="px-1 py-1">
                        <input
                          ref={setCellRef(rowIdx, 0)}
                          type="number"
                          min={1}
                          value={row.soLuong}
                          onChange={(e: ChangeEvent<HTMLInputElement>) =>
                            updateRow(row.id, 'soLuong', e.target.value)
                          }
                          onKeyDown={(e) => handleCellKeyDown(e, rowIdx, 0)}
                          placeholder="0"
                          className={cn(
                            'w-full h-7 px-2 rounded border text-xs text-right bg-white',
                            'border-slate-200 focus:border-orange-400 focus:outline-none focus:ring-1 focus:ring-orange-300',
                            'placeholder:text-slate-300',
                          )}
                        />
                      </td>

                      {/* Đơn giá */}
                      <td className="px-1 py-1">
                        <input
                          ref={setCellRef(rowIdx, 1)}
                          type="number"
                          min={0}
                          step={1000}
                          value={row.donGia}
                          onChange={(e: ChangeEvent<HTMLInputElement>) =>
                            updateRow(row.id, 'donGia', e.target.value)
                          }
                          onKeyDown={(e) => handleCellKeyDown(e, rowIdx, 1)}
                          placeholder="0"
                          className={cn(
                            'w-full h-7 px-2 rounded border text-xs text-right bg-white',
                            'border-slate-200 focus:border-orange-400 focus:outline-none focus:ring-1 focus:ring-orange-300',
                            'placeholder:text-slate-300',
                          )}
                        />
                      </td>

                      {/* Thành tiền */}
                      <td className="px-2 py-1 text-right">
                        <span className={cn('font-medium', thanhTien > 0 ? 'text-orange-600' : 'text-slate-300')}>
                          {thanhTien > 0 ? fmt(thanhTien) : '—'}
                        </span>
                      </td>

                      {/* Hạn sử dụng */}
                      <td className="px-1 py-1">
                        <input
                          ref={setCellRef(rowIdx, 2)}
                          type="date"
                          value={row.hanSuDung}
                          onChange={(e: ChangeEvent<HTMLInputElement>) =>
                            updateRow(row.id, 'hanSuDung', e.target.value)
                          }
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              e.preventDefault()
                              if (rowIdx === rows.length - 1) addRow()
                              else focusCell(rowIdx + 1, 0)
                            }
                          }}
                          className={cn(
                            'w-full h-7 px-2 rounded border text-xs bg-white',
                            'border-slate-200 focus:border-orange-400 focus:outline-none focus:ring-1 focus:ring-orange-300',
                          )}
                        />
                      </td>

                      {/* Delete row */}
                      <td className="px-1 py-1 text-center">
                        <button
                          onClick={() => removeRow(row.id)}
                          disabled={rows.length === 1}
                          className="h-6 w-6 rounded flex items-center justify-center text-slate-300 hover:text-red-500 hover:bg-red-50 disabled:opacity-30 disabled:cursor-not-allowed transition-colors mx-auto"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>

          {/* Add row button at bottom */}
          <button
            onClick={addRow}
            className="w-full py-2 text-xs text-slate-400 hover:text-orange-600 hover:bg-orange-50 transition-colors border-t flex items-center justify-center gap-1"
          >
            <Plus className="h-3.5 w-3.5" />
            Thêm dòng (Enter)
          </button>
        </div>

        {/* Payment section */}
        <div className="bg-white rounded-lg border p-4 space-y-3">
          <p className="text-[10px] font-semibold text-slate-500 uppercase tracking-wide">
            Hình thức thanh toán
          </p>

          {/* Radio cards */}
          <div className="grid grid-cols-3 gap-2">
            {[{ value: 'none' as const, label: 'Không ghi nhận', icon: PackageOpen, desc: 'Chỉ nhập kho, không ghi chi phí' }, ...HTTT_OPTIONS].map((opt) => {
              const Icon = opt.icon
              const selected = hinhThuc === opt.value
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setHinhThuc(opt.value)}
                  className={cn(
                    'border rounded-lg p-3 text-left transition-all',
                    selected
                      ? 'border-orange-400 bg-orange-50 ring-1 ring-orange-300'
                      : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50',
                  )}
                >
                  <div className="flex items-center gap-2 mb-1">
                    <Icon className={cn('h-3.5 w-3.5', selected ? 'text-orange-600' : 'text-slate-400')} />
                    <span className={cn('text-xs font-semibold', selected ? 'text-orange-700' : 'text-slate-600')}>
                      {opt.label}
                    </span>
                  </div>
                  <p className="text-[10px] text-slate-400">{opt.desc}</p>
                </button>
              )
            })}
          </div>

          {/* Conditional extra fields */}
          {hinhThuc !== 'none' && hinhThuc !== 'ghiNo' && (
            <div className="grid grid-cols-2 gap-3 pt-1 border-t">
              {hinhThuc === 'motPhan' && (
                <div className="space-y-1">
                  <Label className="text-xs">
                    Số tiền thanh toán
                    {tongGiaTri > 0 && (
                      <span className="text-slate-400 ml-1">(tối đa {fmt(tongGiaTri)})</span>
                    )}
                  </Label>
                  <Input
                    type="number"
                    min={1}
                    max={tongGiaTri || undefined}
                    step={1000}
                    value={soTienThanhToan}
                    onChange={(e) => setSoTienThanhToan(e.target.value)}
                    placeholder="0"
                    className="h-8 text-xs"
                  />
                  {tongGiaTri > 0 && soTienThanhToan && parseFloat(soTienThanhToan) < tongGiaTri && (
                    <p className="text-[10px] text-amber-600">
                      Ghi nợ NCC: {fmt(tongGiaTri - (parseFloat(soTienThanhToan) || 0))}
                    </p>
                  )}
                </div>
              )}
              <div className="space-y-1">
                <Label className="text-xs">Phương thức thanh toán</Label>
                <Select value={phuongThuc} onValueChange={(v) => setPhuongThuc(v as PhuongThucThanhToan)}>
                  <SelectTrigger className="h-8 text-xs">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="TienMat" className="text-xs">Tiền mặt</SelectItem>
                    <SelectItem value="ChuyenKhoan" className="text-xs">Chuyển khoản</SelectItem>
                    <SelectItem value="The" className="text-xs">Thẻ</SelectItem>
                    <SelectItem value="Khac" className="text-xs">Khác</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          )}

          {hinhThuc === 'ghiNo' && maNCC === 'none' && (
            <p className="text-xs text-amber-600 flex items-center gap-1">
              <AlertCircle className="h-3.5 w-3.5" />
              Vui lòng chọn nhà cung cấp để ghi nợ
            </p>
          )}
          {hinhThuc === 'ghiNo' && maNCC !== 'none' && tongGiaTri > 0 && (
            <p className="text-[10px] text-indigo-600 font-medium">
              Sẽ ghi nợ {fmt(tongGiaTri)} vào dư nợ NCC
            </p>
          )}
        </div>

        {/* Total + Submit */}
        <div className="bg-white rounded-lg border p-4 flex items-center justify-between">
          <div className="space-y-0.5">
            <p className="text-[10px] text-slate-500 uppercase tracking-wide">Tổng giá trị phiếu</p>
            <p className="text-2xl font-bold text-orange-600">
              {tongGiaTri > 0 ? fmt(tongGiaTri) : '—'}
            </p>
            {validRowCount > 0 && (
              <p className="text-xs text-slate-400">{validRowCount} mặt hàng</p>
            )}
          </div>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              className="text-xs"
              onClick={() => {
                setRows([newRow()])
                setMaNCC('none')
                setSoHoaDon(autoInvoiceNo())
                setGhiChu('')
                setHinhThuc('none')
                setSoTienThanhToan('')
                setPhuongThuc('TienMat')
                mutation.reset()
              }}
            >
              Xóa phiếu
            </Button>
            <Button
              size="sm"
              className="text-xs bg-orange-600 hover:bg-orange-700 px-6"
              disabled={!canSubmit || mutation.isPending}
              onClick={() => mutation.mutate()}
            >
              {mutation.isPending ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin mr-1.5" />
              ) : (
                <PackageOpen className="h-3.5 w-3.5 mr-1.5" />
              )}
              Lưu phiếu nhập
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}
