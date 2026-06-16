'use client'

import { useEffect, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Loader2, Search, X, CheckCircle2, AlertCircle, ReceiptText } from 'lucide-react'
import { format } from 'date-fns'
import { financeApi } from '@/lib/api'
import { usePatientSearch } from '@/hooks/use-patients'
import { useAuthStore } from '@/store/auth.store'
import type { PhuongThucThanhToan, ThanhToanItem } from '@/types/finance'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'

const fmt = (n: number) =>
  new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(n)

// Hardcoded demo staff ID — in production this comes from auth context
const STAFF_ID_DEMO = 'NV001'

type GiamGiaMode = 'amount' | 'percent'

interface Props {
  open: boolean
  onOpenChange: (open: boolean) => void
  invoice?: ThanhToanItem | null
  onSaved?: (invoice: ThanhToanItem, collectNow: boolean) => void
}

// ─── Patient picker (simplified, no "create new" option) ─────────────────────

function PatientPicker({
  maBN,
  patientName,
  onSelect,
  onClear,
}: {
  maBN: string
  patientName: string
  onSelect: (maBN: string, hoTen: string) => void
  onClear: () => void
}) {
  const [query, setQuery] = useState('')
  const { data: results = [], isLoading } = usePatientSearch(query)
  const showDropdown = query.trim().length > 0

  if (maBN) {
    return (
      <div className="flex items-center gap-2 rounded-md border px-3 py-2 border-green-200 bg-green-50">
        <CheckCircle2 className="w-4 h-4 text-green-500 shrink-0" />
        <div className="flex-1 min-w-0">
          <p className="text-xs font-semibold text-green-800 truncate">{patientName}</p>
          <p className="text-[10px] text-green-600 font-mono">{maBN}</p>
        </div>
        <button type="button" onClick={onClear} className="text-green-400 hover:text-green-700 transition-colors">
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
    )
  }

  return (
    <div className="space-y-1.5">
      <div className="relative">
        <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400 pointer-events-none" />
        <Input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Tìm theo tên hoặc số điện thoại..."
          className="pl-8 h-8 text-xs"
        />
        {isLoading && (
          <Loader2 className="absolute right-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400 animate-spin" />
        )}
      </div>

      {showDropdown && (
        <div className="rounded-md border border-slate-200 bg-white shadow-lg overflow-hidden">
          <ScrollArea className="max-h-40">
            {results.length === 0 && !isLoading && (
              <div className="px-3 py-2.5 text-xs text-slate-400">Không tìm thấy bệnh nhân</div>
            )}
            {results.map((p) => (
              <button
                type="button"
                key={p.maBN}
                onClick={() => { onSelect(p.maBN, p.hoTen); setQuery('') }}
                className="w-full px-3 py-2 text-left hover:bg-blue-50 border-b border-slate-50 last:border-0 transition-colors"
              >
                <div className="text-xs font-semibold text-slate-700">{p.hoTen}</div>
                <div className="text-[10px] text-slate-400 font-mono">
                  {p.maBN} · {p.soDienThoai ?? 'Chưa có SĐT'}
                </div>
              </button>
            ))}
          </ScrollArea>
        </div>
      )}
    </div>
  )
}

// ─── Main dialog ──────────────────────────────────────────────────────────────

export function InvoiceFormDialog({ open, onOpenChange, invoice, onSaved }: Props) {
  const qc = useQueryClient()
  const { user } = useAuthStore()
  const isEdit = !!invoice

  const [maBN, setMaBN] = useState('')
  const [patientName, setPatientName] = useState('')
  const [maPK, setMaPK] = useState('')
  const [giamGiaMode, setGiamGiaMode] = useState<GiamGiaMode>('amount')
  const [giamGiaAmount, setGiamGiaAmount] = useState(0)
  const [giamGiaPercent, setGiamGiaPercent] = useState(0)
  const [lyDoGiamGia, setLyDoGiamGia] = useState('')
  const [ghiChu, setGhiChu] = useState('')

  // Reset / prefill on open
  useEffect(() => {
    if (!open) return
    if (invoice) {
      setMaBN(invoice.phieuKham?.benhNhan?.maBN ?? '')
      setPatientName(invoice.phieuKham?.benhNhan?.hoTen ?? '')
      setMaPK(invoice.maPK)
      setGiamGiaMode('amount')
      setGiamGiaAmount(invoice.giamGia)
      setGiamGiaPercent(
        invoice.tongTien > 0 ? Math.round((invoice.giamGia / invoice.tongTien) * 100) : 0,
      )
      setLyDoGiamGia(invoice.lyDoGiamGia ?? '')
      setGhiChu(invoice.ghiChu ?? '')
    } else {
      setMaBN('')
      setPatientName('')
      setMaPK('')
      setGiamGiaMode('amount')
      setGiamGiaAmount(0)
      setGiamGiaPercent(0)
      setLyDoGiamGia('')
      setGhiChu('')
    }
  }, [open, invoice])

  // Unbilled treatment records for the selected patient (create mode only)
  const { data: unbilled, isLoading: unbilledLoading } = useQuery({
    queryKey: ['unbilled-treatments', maBN],
    queryFn: () => financeApi.listUnbilledTreatments(maBN),
    enabled: open && !isEdit && !!maBN,
  })

  // Itemized draft for the selected treatment record
  const { data: draft, isFetching: draftLoading } = useQuery({
    queryKey: ['invoice-draft', maPK],
    queryFn: () => financeApi.generateDraft(maPK),
    enabled: open && !!maPK,
  })

  const tongTienDichVu = draft?.tongTienDichVu ?? 0
  const tongTienThuoc = draft?.tongTienThuoc ?? 0
  const tongTien = tongTienDichVu + tongTienThuoc
  const giamGia =
    giamGiaMode === 'percent'
      ? Math.round((tongTien * giamGiaPercent) / 100)
      : Math.min(giamGiaAmount, tongTien)
  const thanhTienThuc = Math.max(0, tongTien - giamGia)

  const items = [
    ...(draft?.chiTietDichVu ?? []).map((it) => ({ ...it, loai: 'Dịch vụ' as const })),
    ...(draft?.chiTietThuoc ?? []).map((it) => ({ ...it, loai: 'Thuốc' as const })),
  ]

  const selectPatient = (newMaBN: string, hoTen: string) => {
    setMaBN(newMaBN)
    setPatientName(hoTen)
    setMaPK('')
  }

  const clearPatient = () => {
    setMaBN('')
    setPatientName('')
    setMaPK('')
  }

  const createMutation = useMutation({
    mutationFn: () =>
      financeApi.createInvoice({
        maPK,
        maNV: user?.maNV ?? STAFF_ID_DEMO,
        tongTienDichVu,
        tongTienThuoc,
        giamGia,
        lyDoGiamGia: lyDoGiamGia || undefined,
        soTienThu: 0,
        phuongThuc: 'TienMat' as PhuongThucThanhToan,
        ghiChu: ghiChu || undefined,
      }),
  })

  const updateMutation = useMutation({
    mutationFn: () =>
      financeApi.updateInvoice(invoice!.maTT, {
        tongTienDichVu,
        tongTienThuoc,
        giamGia,
        lyDoGiamGia: lyDoGiamGia || undefined,
        ghiChu: ghiChu || undefined,
      }),
  })

  const isPending = createMutation.isPending || updateMutation.isPending
  const error = createMutation.error ?? updateMutation.error
  const canSave = isEdit ? !!invoice : !!maPK && !!draft && !draft.daCoHoaDon

  const handleSave = async (collectNow: boolean) => {
    try {
      const result = isEdit ? await updateMutation.mutateAsync() : await createMutation.mutateAsync()
      qc.invalidateQueries({ queryKey: ['invoices'] })
      qc.invalidateQueries({ queryKey: ['debts'] })
      qc.invalidateQueries({ queryKey: ['finance-summary'] })
      onOpenChange(false)
      onSaved?.(result, collectNow)
    } catch {
      // error surfaced via mutation.error below
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl max-h-[90vh] flex flex-col p-0">
        <DialogHeader className="px-4 pt-4 pb-0 shrink-0">
          <DialogTitle className="flex items-center gap-2 text-base">
            <ReceiptText className="h-4 w-4 text-amber-600" />
            {isEdit ? `Chỉnh sửa hóa đơn ${invoice?.maTT}` : 'Tạo hóa đơn mới'}
          </DialogTitle>
        </DialogHeader>

        <div className="flex-1 overflow-y-auto px-4 py-3 space-y-4">
          {/* Part 1: Patient + treatment record */}
          <section className="space-y-2">
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide">
              Bệnh nhân &amp; phiếu khám
            </p>
            {isEdit ? (
              <div className="flex items-center gap-2 rounded-md border px-3 py-2 bg-slate-50">
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-semibold text-slate-700 truncate">{patientName || '—'}</p>
                  <p className="text-[10px] text-slate-400 font-mono">Phiếu khám: {maPK}</p>
                </div>
              </div>
            ) : (
              <>
                <PatientPicker
                  maBN={maBN}
                  patientName={patientName}
                  onSelect={selectPatient}
                  onClear={clearPatient}
                />
                {maBN && (
                  <div className="space-y-1">
                    <Label className="text-xs">Phiếu khám chưa lập hóa đơn</Label>
                    <Select value={maPK} onValueChange={setMaPK}>
                      <SelectTrigger className="h-8 text-xs">
                        <SelectValue
                          placeholder={
                            unbilledLoading
                              ? 'Đang tải...'
                              : unbilled?.length
                                ? 'Chọn phiếu khám...'
                                : 'Không có phiếu khám chưa lập hóa đơn'
                          }
                        />
                      </SelectTrigger>
                      <SelectContent>
                        {unbilled?.map((u) => (
                          <SelectItem key={u.maPK} value={u.maPK} className="text-xs">
                            {format(new Date(u.ngayKham), 'dd/MM/yyyy')} — {u.tenDichVu || 'Khám'} ({fmt(u.tongTien)})
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                )}
              </>
            )}
          </section>

          {/* Part 2: Items table */}
          {maPK && (
            <section className="space-y-2">
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide">
                Chi tiết dịch vụ &amp; thuốc
              </p>
              <div className="border rounded-md overflow-hidden">
                {draftLoading ? (
                  <div className="flex items-center justify-center py-6 text-slate-400">
                    <Loader2 className="h-4 w-4 animate-spin mr-2" />
                    <span className="text-xs">Đang tải...</span>
                  </div>
                ) : (
                  <table className="w-full text-xs">
                    <thead className="bg-slate-50 border-b">
                      <tr>
                        <th className="text-center px-2 py-1.5 font-medium text-slate-500 w-8">STT</th>
                        <th className="text-left px-2 py-1.5 font-medium text-slate-500">Tên dịch vụ / thuốc</th>
                        <th className="text-center px-2 py-1.5 font-medium text-slate-500 w-16">SL</th>
                        <th className="text-right px-2 py-1.5 font-medium text-slate-500 w-24">Đơn giá</th>
                        <th className="text-right px-2 py-1.5 font-medium text-slate-500 w-28">Thành tiền</th>
                      </tr>
                    </thead>
                    <tbody>
                      {items.length === 0 ? (
                        <tr>
                          <td colSpan={5} className="text-center py-4 text-slate-400">
                            Không có dữ liệu
                          </td>
                        </tr>
                      ) : (
                        items.map((it, i) => (
                          <tr key={i} className="border-b border-slate-100 last:border-0">
                            <td className="text-center px-2 py-1.5 text-slate-400">{i + 1}</td>
                            <td className="px-2 py-1.5">
                              {it.ten}
                              {it.viTriRang && <span className="ml-1 text-slate-400">({it.viTriRang})</span>}
                              <Badge variant="outline" className="ml-1.5 text-[9px] px-1 py-0">
                                {it.loai}
                              </Badge>
                            </td>
                            <td className="text-center px-2 py-1.5">
                              {it.soLuong}{it.donViTinh ? ` ${it.donViTinh}` : ''}
                            </td>
                            <td className="text-right px-2 py-1.5">{fmt(it.donGia)}</td>
                            <td className="text-right px-2 py-1.5 font-medium">{fmt(it.thanhTien)}</td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                )}
              </div>
            </section>
          )}

          {/* Part 3: Totals & discount */}
          {maPK && (
            <section className="space-y-3">
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Thanh toán</p>

              <div className="space-y-1">
                <Label className="text-xs">Tổng tiền (total_amount)</Label>
                <Input value={fmt(tongTien)} readOnly className="h-8 text-xs bg-slate-50 font-semibold" />
              </div>

              <div className="space-y-1">
                <Label className="text-xs">Giảm giá (discount_amount)</Label>
                <div className="flex gap-2">
                  <Input
                    type="number"
                    min={0}
                    max={giamGiaMode === 'percent' ? 100 : tongTien}
                    value={giamGiaMode === 'percent' ? giamGiaPercent : giamGiaAmount}
                    onChange={(e) => {
                      const v = Math.max(0, Number(e.target.value))
                      if (giamGiaMode === 'percent') setGiamGiaPercent(Math.min(100, v))
                      else setGiamGiaAmount(Math.min(tongTien, v))
                    }}
                    className="h-8 text-xs flex-1"
                  />
                  <Select value={giamGiaMode} onValueChange={(v) => setGiamGiaMode(v as GiamGiaMode)}>
                    <SelectTrigger className="h-8 text-xs w-20">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="amount" className="text-xs">VNĐ</SelectItem>
                      <SelectItem value="percent" className="text-xs">%</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {giamGia > 0 && (
                <div className="space-y-1">
                  <Label className="text-xs">Lý do giảm giá</Label>
                  <Input
                    value={lyDoGiamGia}
                    onChange={(e) => setLyDoGiamGia(e.target.value)}
                    placeholder="Ghi rõ lý do..."
                    className="h-8 text-xs"
                  />
                </div>
              )}

              <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 flex justify-between items-center">
                <span className="text-sm font-semibold text-amber-800">
                  Thành tiền (final_amount)
                </span>
                <span className="text-lg font-bold text-amber-700">{fmt(thanhTienThuc)}</span>
              </div>

              <div className="space-y-1">
                <Label className="text-xs">Ghi chú</Label>
                <Textarea
                  value={ghiChu}
                  onChange={(e) => setGhiChu(e.target.value)}
                  placeholder="Tuỳ chọn..."
                  className="text-xs min-h-16"
                />
              </div>
            </section>
          )}

          {error && (
            <div className="p-2.5 rounded-md bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2">
              <AlertCircle className="h-4 w-4 shrink-0" />
              {(error as Error).message}
            </div>
          )}
        </div>

        <DialogFooter className="px-4 pb-4 gap-2 shrink-0">
          <Button variant="outline" size="sm" onClick={() => onOpenChange(false)}>
            Hủy bỏ
          </Button>
          <Button
            variant="secondary"
            size="sm"
            disabled={!canSave || isPending}
            onClick={() => handleSave(false)}
          >
            {isPending && <Loader2 className="h-3.5 w-3.5 animate-spin mr-1.5" />}
            Lưu Hóa đơn
          </Button>
          <Button
            size="sm"
            className="bg-amber-600 hover:bg-amber-700"
            disabled={!canSave || isPending}
            onClick={() => handleSave(true)}
          >
            {isPending && <Loader2 className="h-3.5 w-3.5 animate-spin mr-1.5" />}
            Lưu &amp; Thu tiền ngay
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
