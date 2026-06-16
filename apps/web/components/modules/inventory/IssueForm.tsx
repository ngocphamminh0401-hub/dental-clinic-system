'use client'

import {
  useState,
  useRef,
  useCallback,
  KeyboardEvent,
  ChangeEvent,
} from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import {
  Plus,
  Trash2,
  Loader2,
  CheckCircle2,
  AlertCircle,
  PackageCheck,
  Info,
  AlertTriangle,
  X,
} from 'lucide-react'
import { inventoryApi } from '@/lib/api'
import { useAuthStore } from '@/store/auth.store'
import type { LyDoXuatKho, SupplyStockInfo } from '@/types/inventory'
import { SupplyComboCell } from './SupplyComboCell'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { cn } from '@/lib/utils'

const fmt = (n: number) =>
  new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(n)

const LY_DO_LABELS: Record<LyDoXuatKho, string> = {
  DieuTri: 'Điều trị',
  HuHong: 'Hư hỏng',
  ThanhLy: 'Thanh lý',
  Khac: 'Khác',
}

interface DetailRow {
  id: number
  maVT: string
  tenVT: string
  donViTinh: string
  soLuong: string
  donGia: string
  ghiChu: string
}

let _rowId = 0
const newRow = (): DetailRow => ({
  id: ++_rowId,
  maVT: '',
  tenVT: '',
  donViTinh: '',
  soLuong: '',
  donGia: '',
  ghiChu: '',
})

const COLS = ['soLuong', 'donGia', 'ghiChu'] as const

// ─── StockBadge ───────────────────────────────────────────────────────────────

function StockBadge({
  info,
  loading,
  requested,
}: {
  info: SupplyStockInfo | null | undefined
  loading: boolean
  requested: number
}) {
  if (loading) return <span className="text-[10px] text-slate-400 animate-pulse">Kiểm tra...</span>
  if (!info) return null

  const { tonKho, donViTinh, tonToiThieu } = info
  const ok = tonKho >= requested && requested > 0
  const low = tonKho > 0 && tonKho < tonToiThieu
  const empty = tonKho <= 0

  return (
    <span
      className={cn(
        'text-[10px] font-medium',
        empty
          ? 'text-red-600'
          : !ok && requested > 0
            ? 'text-red-500'
            : low
              ? 'text-amber-600'
              : 'text-emerald-600',
      )}
    >
      {empty
        ? '⚠ Hết hàng'
        : !ok && requested > 0
          ? `⚠ Tồn: ${tonKho} ${donViTinh} (yêu cầu: ${requested})`
          : `✓ Tồn: ${tonKho} ${donViTinh}`}
    </span>
  )
}

// ─── ThanhLyInfoPanel ─────────────────────────────────────────────────────────

function ThanhLyInfoPanel({
  rows,
  maXK,
  onClose,
}: {
  rows: DetailRow[]
  maXK: string
  onClose: () => void
}) {
  const totalValue = rows
    .filter((r) => r.maVT.trim() && r.soLuong && r.donGia)
    .reduce((s, r) => s + parseInt(r.soLuong) * parseFloat(r.donGia), 0)

  const validRows = rows.filter((r) => r.maVT.trim() && r.soLuong && r.donGia)

  return (
    <div className="mx-4 mt-3 rounded-md border border-blue-200 bg-blue-50 p-3 text-xs">
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-start gap-2 flex-1 min-w-0">
          <Info className="h-4 w-4 text-blue-500 mt-0.5 shrink-0" />
          <div className="space-y-1.5 min-w-0">
            <p className="font-semibold text-blue-800">
              Phiếu thanh lý <span className="font-mono">{maXK}</span> đã được ghi nhận
            </p>
            <p className="text-blue-700">
              Tổng giá trị tài sản thanh lý: <strong>{fmt(totalValue)}</strong>
            </p>
            <div className="text-blue-600 space-y-0.5">
              {validRows.map((r) => (
                <div key={r.id} className="font-mono">
                  • {r.maVT} — SL: {r.soLuong} × {fmt(parseFloat(r.donGia))} ={' '}
                  {fmt(parseInt(r.soLuong) * parseFloat(r.donGia))}
                  {r.ghiChu && <span className="font-sans text-blue-500 ml-1">({r.ghiChu})</span>}
                </div>
              ))}
            </div>
            <p className="text-blue-500 italic">
              Lưu ý: Thanh lý vật tư không phát sinh doanh thu. Phiếu xuất kho đã trừ tồn kho tương ứng.
            </p>
          </div>
        </div>
        <button
          onClick={onClose}
          className="text-blue-400 hover:text-blue-600 shrink-0 mt-0.5"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  )
}

// ─── IssueForm ────────────────────────────────────────────────────────────────

export function IssueForm() {
  const qc = useQueryClient()
  const user = useAuthStore((s) => s.user)

  // Header
  const [lyDo, setLyDo] = useState<LyDoXuatKho>('DieuTri')
  const [maPK, setMaPK] = useState('')
  const [ngayXuat, setNgayXuat] = useState(new Date().toISOString().split('T')[0])
  const [ghiChu, setGhiChu] = useState('')

  // Detail rows
  const [rows, setRows] = useState<DetailRow[]>([newRow()])

  // Stock cache: rowId → SupplyStockInfo | null | 'loading'
  const [stockMap, setStockMap] = useState<Map<number, SupplyStockInfo | null | 'loading'>>(
    new Map(),
  )

  // ThanhLy result dialog
  const [thanhLyResult, setThanhLyResult] = useState<{
    maXK: string
    rows: DetailRow[]
  } | null>(null)

  // Ref grid
  const cellRefs = useRef<Array<Array<HTMLInputElement | null>>>([[]])

  const ensureRefRow = (rowIdx: number) => {
    if (!cellRefs.current[rowIdx]) cellRefs.current[rowIdx] = []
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
    setStockMap((prev) => {
      const next = new Map(prev)
      next.delete(id)
      return next
    })
  }

  const updateRowFromSupply = (rowId: number, s: { maVT: string; tenVT: string; donViTinh: string; giaNhap: number }) => {
    setRows((prev) =>
      prev.map((r) =>
        r.id === rowId
          ? { ...r, maVT: s.maVT, tenVT: s.tenVT, donViTinh: s.donViTinh, donGia: String(s.giaNhap) }
          : r,
      ),
    )
    // Pre-load stock info
    lookupStock(rowId, s.maVT)
    const rowIdx = rows.findIndex((r) => r.id === rowId)
    if (rowIdx >= 0) focusCell(rowIdx, 0)
  }

  const updateRow = (id: number, field: keyof DetailRow, value: string) => {
    setRows((prev) => prev.map((r) => (r.id === id ? { ...r, [field]: value } : r)))
    // Clear stock cache when maVT changes
    if (field === 'maVT') {
      setStockMap((prev) => {
        const next = new Map(prev)
        next.delete(id)
        return next
      })
    }
  }

  const lookupStock = async (rowId: number, maVT: string) => {
    const trimmed = maVT.trim().toUpperCase()
    if (!trimmed) return
    setStockMap((prev) => new Map(prev).set(rowId, 'loading'))
    try {
      const info = await inventoryApi.getSupplyStock(trimmed)
      setStockMap((prev) => new Map(prev).set(rowId, info))
    } catch {
      setStockMap((prev) => new Map(prev).set(rowId, null))
    }
  }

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

  const tongGiaTri = rows.reduce(
    (sum, row) => sum + (parseFloat(row.soLuong) || 0) * (parseFloat(row.donGia) || 0),
    0,
  )

  const validRowCount = rows.filter((r) => r.maVT.trim() && r.soLuong && r.donGia).length

  const mutation = useMutation({
    mutationFn: () => {
      const validRows = rows.filter((r) => r.maVT.trim() && r.soLuong && r.donGia)
      return inventoryApi.createIssue({
        maNV: user?.maNV ?? 'NV001',
        maPK: lyDo === 'DieuTri' && maPK ? maPK.trim() : undefined,
        ngayXuat,
        lyDo,
        ghiChu: ghiChu || undefined,
        chiTiet: validRows.map((r) => ({
          maVT: r.maVT.trim().toUpperCase(),
          soLuong: parseInt(r.soLuong),
          donGia: parseFloat(r.donGia),
          ghiChu: r.ghiChu || undefined,
        })),
      })
    },
    onSuccess: (data) => {
      qc.invalidateQueries({ queryKey: ['inventory-supplies'] })
      qc.invalidateQueries({ queryKey: ['inventory-stats'] })
      qc.invalidateQueries({ queryKey: ['inventory-low-stock'] })
      qc.invalidateQueries({ queryKey: ['inventory-issues'] })
      qc.invalidateQueries({ queryKey: ['inventory-monthly-stats'] })

      if (lyDo === 'ThanhLy') {
        setThanhLyResult({ maXK: (data as any)?.maXK ?? '', rows: [...rows] })
      } else {
        setThanhLyResult(null)
      }

      setMaPK('')
      setGhiChu('')
      setRows([newRow()])
      setStockMap(new Map())
      cellRefs.current = [[]]
    },
  })

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="bg-white border-b px-4 py-3 flex items-center gap-2">
        <PackageCheck className="h-4 w-4 text-orange-600" />
        <span className="text-sm font-semibold text-slate-700">Lập phiếu xuất kho</span>
        <span className="text-xs text-slate-400 ml-1">
          (Enter để di chuyển ô · di chuyển ra khỏi ô Mã VT để kiểm tra tồn kho)
        </span>
      </div>

      {/* Banners */}
      {mutation.isSuccess && !thanhLyResult && (
        <div className="mx-4 mt-3 p-3 rounded-md bg-green-50 border border-green-200 text-green-700 text-xs flex items-center gap-2">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          Lập phiếu xuất thành công! Mã phiếu:{' '}
          <strong>{(mutation.data as any)?.maXK}</strong>
        </div>
      )}
      {mutation.isError && (
        <div className="mx-4 mt-3 p-3 rounded-md bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2">
          <AlertCircle className="h-4 w-4 shrink-0" />
          {(mutation.error as Error).message}
        </div>
      )}
      {thanhLyResult && (
        <ThanhLyInfoPanel
          maXK={thanhLyResult.maXK}
          rows={thanhLyResult.rows}
          onClose={() => setThanhLyResult(null)}
        />
      )}

      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {/* Master section */}
        <div className="bg-white rounded-lg border p-4">
          <p className="text-[10px] font-semibold text-slate-500 uppercase tracking-wide mb-3">
            Thông tin phiếu
          </p>
          <div className="grid grid-cols-4 gap-3">
            <div className="space-y-1">
              <Label className="text-xs">Lý do xuất</Label>
              <Select value={lyDo} onValueChange={(v) => setLyDo(v as LyDoXuatKho)}>
                <SelectTrigger className="h-8 text-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {(Object.keys(LY_DO_LABELS) as LyDoXuatKho[]).map((k) => (
                    <SelectItem key={k} value={k} className="text-xs">
                      {LY_DO_LABELS[k]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {lyDo === 'DieuTri' && (
              <div className="space-y-1">
                <Label className="text-xs">Mã phiếu khám (nếu có)</Label>
                <Input
                  value={maPK}
                  onChange={(e) => setMaPK(e.target.value)}
                  placeholder="PK..."
                  className="h-8 text-xs font-mono"
                />
              </div>
            )}

            {lyDo === 'ThanhLy' && (
              <div className="col-span-1 flex items-end pb-0.5">
                <div className="text-[10px] text-amber-700 bg-amber-50 border border-amber-200 rounded px-2 py-1.5 leading-relaxed">
                  <AlertTriangle className="h-3 w-3 inline mr-1 text-amber-500" />
                  Phiếu thanh lý sẽ trừ tồn kho nhưng không ghi doanh thu
                </div>
              </div>
            )}

            <div className="space-y-1">
              <Label className="text-xs">Ngày xuất</Label>
              <Input
                type="date"
                value={ngayXuat}
                onChange={(e) => setNgayXuat(e.target.value)}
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

        {/* Detail section */}
        <div className="bg-white rounded-lg border">
          <div className="flex items-center justify-between px-4 py-2.5 border-b">
            <p className="text-[10px] font-semibold text-slate-500 uppercase tracking-wide">
              Chi tiết hàng xuất ({validRowCount} dòng hợp lệ)
            </p>
            <Button size="sm" variant="outline" onClick={addRow} className="h-7 text-xs gap-1.5">
              <Plus className="h-3.5 w-3.5" />
              Thêm dòng
            </Button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead className="bg-slate-50 border-b">
                <tr>
                  <th className="text-center px-2 py-2.5 font-semibold text-slate-500 w-8">#</th>
                  <th className="text-left px-2 py-2.5 font-semibold text-slate-500 w-28">Mã VT</th>
                  <th className="text-left px-2 py-2.5 font-semibold text-slate-500">
                    Tên hàng <span className="text-red-400">*</span>
                  </th>
                  <th className="text-right px-2 py-2.5 font-semibold text-slate-500 w-20">
                    Số lượng <span className="text-red-400">*</span>
                  </th>
                  <th className="text-right px-2 py-2.5 font-semibold text-slate-500 w-28">
                    Đơn giá <span className="text-red-400">*</span>
                  </th>
                  <th className="text-right px-2 py-2.5 font-semibold text-slate-500 w-24">Thành tiền</th>
                  <th className="text-left px-2 py-2.5 font-semibold text-slate-500">Ghi chú</th>
                  <th className="w-8" />
                </tr>
              </thead>
              <tbody>
                {rows.map((row, rowIdx) => {
                  const qty = parseFloat(row.soLuong) || 0
                  const price = parseFloat(row.donGia) || 0
                  const thanhTien = qty * price
                  const isValid = row.maVT.trim() && row.soLuong && row.donGia
                  const stockEntry = stockMap.get(row.id)
                  const stockLoading = stockEntry === 'loading'
                  const stockInfo = stockEntry === 'loading' ? undefined : stockEntry

                  // Warn if requested > stock
                  const stockInsufficient =
                    stockInfo && qty > 0 && stockInfo.tonKho < qty

                  return (
                    <tr
                      key={row.id}
                      className={cn(
                        'border-b',
                        stockInsufficient
                          ? 'bg-red-50/40'
                          : isValid
                            ? 'bg-white'
                            : 'bg-slate-50/50',
                      )}
                    >
                      <td className="px-2 py-1 text-center text-slate-400 select-none align-top pt-2">
                        {rowIdx + 1}
                      </td>

                      {/* Mã VT — auto-fill + manual blur lookup */}
                      <td className="px-1 py-1 align-top">
                        <input
                          value={row.maVT}
                          onChange={(e: ChangeEvent<HTMLInputElement>) =>
                            updateRow(row.id, 'maVT', e.target.value.toUpperCase())
                          }
                          onBlur={() => row.maVT.trim() && lookupStock(row.id, row.maVT)}
                          placeholder="VT001"
                          className={cn(
                            'w-full h-7 px-2 rounded border text-xs font-mono bg-white',
                            stockInsufficient
                              ? 'border-red-400 focus:border-red-500 focus:ring-red-300'
                              : 'border-slate-200 focus:border-orange-400 focus:ring-orange-300',
                            'focus:outline-none focus:ring-1 placeholder:text-slate-300',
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
                        <div className="mt-0.5 min-h-[14px] pl-1">
                          <StockBadge info={stockInfo} loading={stockLoading} requested={qty} />
                        </div>
                      </td>

                      <td className="px-1 py-1 align-top">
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
                            stockInsufficient
                              ? 'border-red-400 focus:border-red-500 focus:ring-red-300'
                              : 'border-slate-200 focus:border-orange-400 focus:ring-orange-300',
                            'focus:outline-none focus:ring-1 placeholder:text-slate-300',
                          )}
                        />
                      </td>

                      <td className="px-1 py-1 align-top">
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

                      <td className="px-2 py-1 text-right align-top pt-2">
                        <span
                          className={cn(
                            'font-medium',
                            thanhTien > 0 ? 'text-orange-600' : 'text-slate-300',
                          )}
                        >
                          {thanhTien > 0 ? fmt(thanhTien) : '—'}
                        </span>
                      </td>

                      <td className="px-1 py-1 align-top">
                        <input
                          ref={setCellRef(rowIdx, 2)}
                          value={row.ghiChu}
                          onChange={(e: ChangeEvent<HTMLInputElement>) =>
                            updateRow(row.id, 'ghiChu', e.target.value)
                          }
                          onKeyDown={(e) => handleCellKeyDown(e, rowIdx, 2)}
                          placeholder="Tuỳ chọn..."
                          className={cn(
                            'w-full h-7 px-2 rounded border text-xs bg-white',
                            'border-slate-200 focus:border-orange-400 focus:outline-none focus:ring-1 focus:ring-orange-300',
                            'placeholder:text-slate-300',
                          )}
                        />
                      </td>

                      <td className="px-1 py-1 text-center align-top pt-1.5">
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

          <button
            onClick={addRow}
            className="w-full py-2 text-xs text-slate-400 hover:text-orange-600 hover:bg-orange-50 transition-colors border-t flex items-center justify-center gap-1"
          >
            <Plus className="h-3.5 w-3.5" />
            Thêm dòng (Enter)
          </button>
        </div>

        {/* Total + Submit */}
        <div className="bg-white rounded-lg border p-4 flex items-center justify-between">
          <div className="space-y-0.5">
            <p className="text-[10px] text-slate-500 uppercase tracking-wide">Tổng giá trị xuất</p>
            <p className="text-2xl font-bold text-orange-600">
              {tongGiaTri > 0 ? fmt(tongGiaTri) : '—'}
            </p>
            {validRowCount > 0 && (
              <p className="text-xs text-slate-400">{validRowCount} mặt hàng</p>
            )}
          </div>
          <div className="flex items-center gap-3">
            <div className="text-xs text-slate-400 bg-amber-50 border border-amber-200 rounded px-3 py-2">
              <AlertCircle className="h-3.5 w-3.5 inline mr-1 text-amber-500" />
              Hệ thống tự kiểm tra tồn kho trước khi lưu
            </div>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                className="text-xs"
                onClick={() => {
                  setRows([newRow()])
                  setMaPK('')
                  setGhiChu('')
                  setStockMap(new Map())
                  setThanhLyResult(null)
                  mutation.reset()
                }}
              >
                Xóa phiếu
              </Button>
              <Button
                size="sm"
                className="text-xs bg-orange-600 hover:bg-orange-700 px-6"
                disabled={!validRowCount || mutation.isPending}
                onClick={() => mutation.mutate()}
              >
                {mutation.isPending ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin mr-1.5" />
                ) : (
                  <PackageCheck className="h-3.5 w-3.5 mr-1.5" />
                )}
                Lưu phiếu xuất
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
