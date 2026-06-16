'use client'

import { useEffect, useState } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { Loader2, AlertTriangle } from 'lucide-react'
import { financeApi } from '@/lib/api'
import type { ThanhToanItem } from '@/types/finance'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'

const fmt = (n: number) =>
  new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(n)

interface Props {
  open: boolean
  onOpenChange: (open: boolean) => void
  invoice: ThanhToanItem | null
  onDeleted?: () => void
}

export function DeleteInvoiceDialog({ open, onOpenChange, invoice, onDeleted }: Props) {
  const qc = useQueryClient()

  const [lyDo, setLyDo] = useState('')
  const [maPin, setMaPin] = useState('')

  useEffect(() => {
    if (!open) return
    setLyDo('')
    setMaPin('')
  }, [open, invoice])

  const mutation = useMutation({
    mutationFn: () => financeApi.deleteInvoice(invoice!.maTT, { lyDo, maPin }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['invoices'] })
      qc.invalidateQueries({ queryKey: ['debts'] })
      qc.invalidateQueries({ queryKey: ['finance-summary'] })
      onOpenChange(false)
      onDeleted?.()
    },
  })

  if (!invoice) return null

  const canSubmit = lyDo.trim().length > 0 && maPin.trim().length > 0 && !mutation.isPending

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-sm">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-base text-red-700">
            <AlertTriangle className="h-4 w-4" />
            Xóa hóa đơn {invoice.maTT}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4 py-1">
          <div className="bg-red-50 border border-red-200 rounded-md p-3 text-xs text-red-700 space-y-1">
            <p>Hành động này không thể hoàn tác.</p>
            <div className="flex justify-between">
              <span>Bệnh nhân</span>
              <strong>{invoice.phieuKham?.benhNhan?.hoTen ?? '—'}</strong>
            </div>
            <div className="flex justify-between">
              <span>Số tiền hóa đơn</span>
              <strong>{fmt(invoice.thanhTienThuc)}</strong>
            </div>
          </div>

          <div className="space-y-1">
            <Label className="text-xs">Lý do xóa *</Label>
            <Textarea
              value={lyDo}
              onChange={(e) => setLyDo(e.target.value)}
              placeholder="Nhập lý do xóa hóa đơn..."
              className="text-xs min-h-16"
            />
          </div>

          <div className="space-y-1">
            <Label className="text-xs">Mã PIN quản lý *</Label>
            <Input
              type="password"
              inputMode="numeric"
              value={maPin}
              onChange={(e) => setMaPin(e.target.value)}
              placeholder="••••"
              className="h-8 text-xs"
            />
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
            variant="destructive"
            disabled={!canSubmit}
            onClick={() => mutation.mutate()}
          >
            {mutation.isPending && <Loader2 className="h-3.5 w-3.5 animate-spin mr-1.5" />}
            Xác nhận xóa
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
