'use client'

import { useState } from 'react'
import { AlertTriangle, ShieldOff, Trash2, Loader2, Info, FileText } from 'lucide-react'
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { cn } from '@/lib/utils'
import type { Patient } from '@/types/patient'

interface DeletePatientDialogProps {
  open: boolean
  patient: Patient | null
  onClose: () => void
  onConfirm: (maBN: string, reason: string) => Promise<void>
}

// ─── DeletePatientDialog ──────────────────────────────────────────────────────

export function DeletePatientDialog({ open, patient, onClose, onConfirm }: DeletePatientDialogProps) {
  const [reason, setReason] = useState('')
  const [deleting, setDeleting] = useState(false)
  const [reasonError, setReasonError] = useState('')

  const examCount = patient?.phieuKhams?.length ?? 0
  const canDelete = examCount === 0

  function handleClose() {
    setReason('')
    setReasonError('')
    onClose()
  }

  async function handleConfirm() {
    if (!reason.trim()) {
      setReasonError('Vui lòng nhập lý do xóa')
      return
    }
    if (reason.trim().length < 10) {
      setReasonError('Lý do phải có ít nhất 10 ký tự')
      return
    }
    if (!patient) return

    setDeleting(true)
    try {
      await onConfirm(patient.maBN, reason.trim())
      handleClose()
    } finally {
      setDeleting(false)
    }
  }

  if (!patient) return null

  return (
    <Dialog open={open} onOpenChange={(o) => { if (!o) handleClose() }}>
      <DialogContent className="max-w-md p-0 gap-0 overflow-hidden">

        {/* Header */}
        <DialogHeader className={cn(
          'px-5 pt-5 pb-4 border-b',
          canDelete ? 'border-red-100 bg-red-50' : 'border-orange-100 bg-orange-50',
        )}>
          <DialogTitle className={cn(
            'flex items-center gap-2 text-base',
            canDelete ? 'text-red-700' : 'text-orange-700',
          )}>
            {canDelete
              ? <Trash2 className="w-5 h-5 text-red-500" />
              : <ShieldOff className="w-5 h-5 text-orange-500" />
            }
            {canDelete ? 'Xác nhận xóa hồ sơ' : 'Không thể xóa hồ sơ'}
          </DialogTitle>
        </DialogHeader>

        <div className="px-5 py-4 space-y-4">

          {/* Patient info chip */}
          <div className="flex items-center gap-3 rounded-lg bg-slate-50 border border-slate-200 px-3 py-2.5">
            <div className="w-9 h-9 rounded-lg bg-slate-600 flex items-center justify-center text-white text-xs font-bold shrink-0">
              {patient.hoTen.split(' ').slice(-2).map((w) => w[0]).join('').toUpperCase()}
            </div>
            <div>
              <p className="text-sm font-semibold text-slate-700">{patient.hoTen}</p>
              <p className="text-[11px] text-slate-400 font-mono">{patient.maBN}</p>
            </div>
          </div>

          {/* ── CASE: Cannot delete (has medical records) ── */}
          {!canDelete && (
            <div className="space-y-3">
              <div className="rounded-lg border border-orange-200 bg-orange-50 p-4">
                <div className="flex items-start gap-2.5">
                  <AlertTriangle className="w-4 h-4 text-orange-500 shrink-0 mt-0.5" />
                  <div>
                    <p className="text-sm font-semibold text-orange-700 mb-1">
                      Không thể xóa bệnh nhân này
                    </p>
                    <p className="text-xs text-orange-600 leading-relaxed">
                      Bệnh nhân đã có{' '}
                      <span className="font-bold">{examCount} phiếu khám</span>{' '}
                      trong hệ thống. Hồ sơ bệnh nhân có tiền sử điều trị không được phép xóa
                      để đảm bảo tính toàn vẹn của dữ liệu y tế và tuân thủ quy định pháp luật.
                    </p>
                  </div>
                </div>
              </div>

              <div className="rounded-lg border border-blue-100 bg-blue-50 p-3">
                <div className="flex items-start gap-2">
                  <Info className="w-4 h-4 text-blue-500 shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs font-semibold text-blue-700 mb-1">Thay thế:</p>
                    <ul className="text-xs text-blue-600 space-y-0.5 list-disc list-inside">
                      <li>Chỉnh sửa thông tin nếu có sai sót</li>
                      <li>Thêm ghi chú vào hồ sơ bệnh nhân</li>
                      <li>Liên hệ quản trị viên nếu cần xử lý đặc biệt</li>
                    </ul>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2 text-[11px] text-slate-400">
                <FileText className="w-3.5 h-3.5" />
                <span>
                  Chức năng xóa không áp dụng cho hồ sơ có lịch sử điều trị.
                </span>
              </div>
            </div>
          )}

          {/* ── CASE: Can delete (no medical records) ── */}
          {canDelete && (
            <div className="space-y-3">
              <div className="rounded-lg border border-red-200 bg-red-50 p-3">
                <div className="flex items-start gap-2">
                  <AlertTriangle className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
                  <p className="text-xs text-red-600 leading-relaxed">
                    Hành động này sẽ xóa vĩnh viễn hồ sơ bệnh nhân. Dữ liệu
                    không thể khôi phục sau khi xóa.
                  </p>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1.5">
                  Lý do xóa hồ sơ <span className="text-red-500">*</span>
                </label>
                <Textarea
                  className={cn(
                    'text-xs min-h-[80px] resize-none',
                    reasonError && 'border-red-400',
                  )}
                  placeholder="Nhập lý do xóa hồ sơ (VD: hồ sơ trùng lặp, yêu cầu của bệnh nhân, nhập sai thông tin...)"
                  value={reason}
                  onChange={(e) => {
                    setReason(e.target.value)
                    if (reasonError) setReasonError('')
                  }}
                />
                {reasonError && (
                  <p className="text-[11px] text-red-500 mt-1">{reasonError}</p>
                )}
                <p className="text-[10px] text-slate-400 mt-1">
                  Tối thiểu 10 ký tự · {reason.trim().length} ký tự đã nhập
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <DialogFooter className="px-5 py-3 border-t border-slate-100 bg-slate-50">
          <Button variant="ghost" size="sm" className="h-8 text-xs" onClick={handleClose}>
            {canDelete ? 'Hủy bỏ' : 'Đóng'}
          </Button>
          {canDelete && (
            <Button
              size="sm"
              variant="destructive"
              className="h-8 text-xs gap-1.5"
              onClick={handleConfirm}
              disabled={deleting}
            >
              {deleting
                ? <><Loader2 className="w-3.5 h-3.5 animate-spin" />Đang xóa...</>
                : <><Trash2 className="w-3.5 h-3.5" />Xóa vĩnh viễn</>
              }
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
