'use client'

import { useEffect, useState } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { Loader2, CreditCard, AlertTriangle } from 'lucide-react'
import { financeApi } from '@/lib/api'
import { useAuthStore } from '@/store/auth.store'
import type { PhuongThucThanhToan, ThanhToanItem } from '@/types/finance'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Checkbox } from '@/components/ui/checkbox'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { cn } from '@/lib/utils'

const fmt = (n: number) =>
  new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(n)

// Hardcoded demo staff ID — in production this comes from auth context
const STAFF_ID_DEMO = 'NV001'

const PHUONG_THUC_LABELS: Record<PhuongThucThanhToan, string> = {
  TienMat: 'Tiền mặt',
  ChuyenKhoan: 'Chuyển khoản',
  The: 'Thẻ (POS)',
  Khac: 'Khác',
}

const today = () => new Date().toISOString().split('T')[0]

function openReceiptWindow(
  invoice: ThanhToanItem,
  soTien: number,
  phuongThuc: PhuongThucThanhToan,
  ngay: string,
) {
  const win = window.open('', '_blank', 'width=420,height=600')
  if (!win) return

  const benhNhan = invoice.phieuKham?.benhNhan
  const daThu = invoice.daThanhToan
  const conLai = invoice.conLai

  win.document.write(`
    <html>
      <head>
        <title>Biên lai thu tiền - ${invoice.maTT}</title>
        <style>
          body { font-family: 'Segoe UI', Arial, sans-serif; padding: 24px; color: #1e293b; }
          h1 { font-size: 16px; text-align: center; margin-bottom: 4px; }
          .sub { text-align: center; font-size: 11px; color: #64748b; margin-bottom: 16px; }
          table { width: 100%; font-size: 12px; border-collapse: collapse; }
          td { padding: 4px 0; }
          td.label { color: #64748b; }
          td.value { text-align: right; font-weight: 600; }
          .total { font-size: 14px; font-weight: 700; border-top: 1px solid #e2e8f0; padding-top: 8px; margin-top: 8px; }
          .remain { color: ${conLai > 0 ? '#dc2626' : '#16a34a'}; }
          .footer { text-align: center; font-size: 11px; color: #94a3b8; margin-top: 24px; }
        </style>
      </head>
      <body>
        <h1>BIÊN LAI THU TIỀN</h1>
        <div class="sub">Mã hóa đơn: ${invoice.maTT} · Ngày: ${new Date(ngay).toLocaleDateString('vi-VN')}</div>
        <table>
          <tr><td class="label">Bệnh nhân</td><td class="value">${benhNhan?.hoTen ?? '—'}</td></tr>
          <tr><td class="label">Tổng phải thu</td><td class="value">${fmt(invoice.thanhTienThuc)}</td></tr>
          <tr><td class="label">Đã thu trước đó</td><td class="value">${fmt(daThu - soTien)}</td></tr>
          <tr><td class="label">Số tiền thu lần này</td><td class="value">${fmt(soTien)}</td></tr>
          <tr><td class="label">Phương thức</td><td class="value">${PHUONG_THUC_LABELS[phuongThuc]}</td></tr>
          <tr class="total"><td class="label">Còn lại</td><td class="value remain">${fmt(conLai)}</td></tr>
        </table>
        <div class="footer">Cảm ơn quý khách!</div>
      </body>
    </html>
  `)
  win.document.close()
  win.focus()
  win.print()
}

interface Props {
  open: boolean
  onOpenChange: (open: boolean) => void
  invoice: ThanhToanItem | null
  onSuccess?: (invoice: ThanhToanItem) => void
}

export function PaymentFormDialog({ open, onOpenChange, invoice, onSuccess }: Props) {
  const qc = useQueryClient()
  const { user } = useAuthStore()

  const [ngay, setNgay] = useState(today())
  const [soTien, setSoTien] = useState(0)
  const [phuongThuc, setPhuongThuc] = useState<PhuongThucThanhToan>('TienMat')
  const [ghiChu, setGhiChu] = useState('')
  const [shouldPrint, setShouldPrint] = useState(true)

  useEffect(() => {
    if (!open || !invoice) return
    setNgay(today())
    setSoTien(invoice.conLai)
    setPhuongThuc('TienMat')
    setGhiChu('')
    setShouldPrint(true)
  }, [open, invoice])

  const mutation = useMutation({
    mutationFn: () =>
      financeApi.collectPayment(invoice!.maTT, {
        maNV: user?.maNV ?? STAFF_ID_DEMO,
        soTien,
        phuongThuc,
        ngay,
        ghiChu: ghiChu || undefined,
      }),
    onSuccess: (result) => {
      qc.invalidateQueries({ queryKey: ['invoices'] })
      qc.invalidateQueries({ queryKey: ['debts'] })
      qc.invalidateQueries({ queryKey: ['finance-summary'] })
      if (shouldPrint) openReceiptWindow(result, soTien, phuongThuc, ngay)
      onOpenChange(false)
      onSuccess?.(result)
    },
  })

  if (!invoice) return null

  const overpaid = soTien > invoice.conLai

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-sm">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-base">
            <CreditCard className="h-4 w-4 text-amber-600" />
            Thu tiền
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4 py-1">
          {/* Part 1: read-only invoice info */}
          <div className="bg-slate-50 rounded-md p-3 text-xs space-y-1">
            <p className="text-slate-500">
              Mã hóa đơn: <span className="font-mono text-slate-800">{invoice.maTT}</span>
            </p>
            <p className="text-slate-500">
              Bệnh nhân:{' '}
              <strong className="text-slate-800">
                {invoice.phieuKham?.benhNhan?.hoTen ?? '—'}
              </strong>
            </p>
            <div className="flex justify-between pt-1">
              <span className="text-slate-500">Tổng phải thu</span>
              <span className="font-medium text-slate-800">{fmt(invoice.thanhTienThuc)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Đã thu trước đó</span>
              <span className="font-medium text-green-700">{fmt(invoice.daThanhToan)}</span>
            </div>
          </div>

          {/* Current debt — large & prominent */}
          <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-center">
            <p className="text-[10px] text-slate-500 mb-0.5">Còn nợ hiện tại</p>
            <p className="text-2xl font-bold text-red-600">{fmt(invoice.conLai)}</p>
          </div>

          {/* Part 2: data entry */}
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <Label className="text-xs">Ngày thu</Label>
              <Input
                type="date"
                value={ngay}
                onChange={(e) => setNgay(e.target.value)}
                className="h-8 text-xs"
              />
            </div>
            <div className="space-y-1">
              <Label className="text-xs">Phương thức</Label>
              <Select value={phuongThuc} onValueChange={(v) => setPhuongThuc(v as PhuongThucThanhToan)}>
                <SelectTrigger className="h-8 text-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {(Object.keys(PHUONG_THUC_LABELS) as PhuongThucThanhToan[]).map((k) => (
                    <SelectItem key={k} value={k} className="text-xs">
                      {PHUONG_THUC_LABELS[k]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-1">
            <Label className="text-xs">Số tiền thu (VNĐ)</Label>
            <Input
              type="number"
              min={0.01}
              step={1000}
              value={soTien}
              onChange={(e) => setSoTien(Math.max(0, Number(e.target.value)))}
              className={cn('h-8 text-xs', overpaid && 'border-amber-400')}
            />
            {overpaid && (
              <p className="text-[11px] text-amber-600 flex items-center gap-1">
                <AlertTriangle className="h-3 w-3 shrink-0" />
                Số tiền vượt quá công nợ hiện tại ({fmt(invoice.conLai)}).
              </p>
            )}
          </div>

          <div className="space-y-1">
            <Label className="text-xs">Mã tham chiếu / Ghi chú</Label>
            <Input
              value={ghiChu}
              onChange={(e) => setGhiChu(e.target.value)}
              placeholder="VD: mã giao dịch chuyển khoản..."
              className="h-8 text-xs"
            />
          </div>

          {/* Remaining after this payment */}
          <div
            className={cn(
              'rounded-md p-2 text-xs text-center border',
              invoice.conLai - soTien <= 0
                ? 'bg-green-50 border-green-200 text-green-700'
                : 'bg-amber-50 border-amber-200 text-amber-700',
            )}
          >
            Còn lại sau thu:{' '}
            <strong>{fmt(Math.max(0, invoice.conLai - soTien))}</strong>
          </div>

          <div className="flex items-center gap-2">
            <Checkbox
              id="print-receipt"
              checked={shouldPrint}
              onCheckedChange={(v) => setShouldPrint(v === true)}
            />
            <Label htmlFor="print-receipt" className="text-xs cursor-pointer">
              In biên lai sau khi thu
            </Label>
          </div>

          {mutation.isError && (
            <p className="text-xs text-red-600 text-center">
              {(mutation.error as Error).message}
            </p>
          )}
        </div>

        <DialogFooter>
          <Button variant="outline" size="sm" onClick={() => onOpenChange(false)}>
            Hủy
          </Button>
          <Button
            size="sm"
            className="bg-amber-600 hover:bg-amber-700"
            disabled={soTien <= 0 || mutation.isPending}
            onClick={() => mutation.mutate()}
          >
            {mutation.isPending && <Loader2 className="h-3.5 w-3.5 animate-spin mr-1.5" />}
            Xác nhận Thu tiền
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
