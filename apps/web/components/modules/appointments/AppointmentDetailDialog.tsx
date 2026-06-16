'use client'

import { useState } from 'react'
import {
  Calendar, Clock, User, Stethoscope, FileText, MessageSquare,
  Pencil, XCircle, ArrowLeft, AlertTriangle, Loader2, CheckCircle2, BellRing,
} from 'lucide-react'
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { cn } from '@/lib/utils'
import type { AppointmentItem, TrangThaiLichHen } from '@/types/appointment'

// ─── Constants ────────────────────────────────────────────────────────────────

const STATUS_CFG: Record<TrangThaiLichHen, { label: string; badge: string }> = {
  CHO_KHAM:  { label: 'Chờ khám',  badge: 'bg-amber-100 text-amber-700 border border-amber-300' },
  DANG_KHAM: { label: 'Đang khám', badge: 'bg-blue-100  text-blue-700  border border-blue-300'  },
  HOAN_TAT:  { label: 'Hoàn tất',  badge: 'bg-green-100 text-green-700 border border-green-300' },
  VANG_MAT:  { label: 'Vắng mặt / Hủy', badge: 'bg-slate-100 text-slate-500 border border-slate-300' },
}

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString('vi-VN', {
    weekday: 'long', day: '2-digit', month: '2-digit', year: 'numeric',
  })
}
function formatTime(iso: string) {
  return new Date(iso).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit', hour12: false })
}
function endTime(iso: string, mins: number) {
  return formatTime(new Date(new Date(iso).getTime() + mins * 60_000).toISOString())
}
function initials(name: string) {
  return name.split(' ').slice(-2).map((w) => w[0]).join('').toUpperCase()
}

// ─── InfoRow ──────────────────────────────────────────────────────────────────

function InfoRow({ icon: Icon, label, value }: {
  icon: React.ComponentType<{ className?: string }>
  label: string
  value: React.ReactNode
}) {
  if (!value) return null
  return (
    <div className="flex items-start gap-3 py-2 border-b border-slate-50 last:border-0">
      <div className="w-7 h-7 rounded-lg bg-slate-100 flex items-center justify-center shrink-0 mt-0.5">
        <Icon className="w-3.5 h-3.5 text-slate-500" />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-wide">{label}</p>
        <p className="text-xs text-slate-700 mt-0.5 leading-relaxed">{value}</p>
      </div>
    </div>
  )
}

// ─── AppointmentDetailDialog ──────────────────────────────────────────────────

interface AppointmentDetailDialogProps {
  open: boolean
  appointment: AppointmentItem | null
  onClose: () => void
  onEdit: (appt: AppointmentItem) => void
  onCancel: (maLH: string, lyDo: string) => Promise<void>
  onCancelSuccess: () => void
  onConfirm?: (appt: AppointmentItem) => void
  onRemind?: (appt: AppointmentItem) => void
}

export function AppointmentDetailDialog({
  open,
  appointment,
  onClose,
  onEdit,
  onCancel,
  onCancelSuccess,
  onConfirm,
  onRemind,
}: AppointmentDetailDialogProps) {
  const [mode, setMode] = useState<'detail' | 'cancel'>('detail')
  const [reason, setReason] = useState('')
  const [reasonError, setReasonError] = useState('')
  const [isCancelling, setIsCancelling] = useState(false)

  if (!appointment) return null

  const status = STATUS_CFG[appointment.trangThai]
  const canCancel = appointment.trangThai === 'CHO_KHAM' || appointment.trangThai === 'DANG_KHAM'

  function handleClose() {
    setMode('detail')
    setReason('')
    setReasonError('')
    onClose()
  }

  function handleGoCancel() {
    setMode('cancel')
    setReason('')
    setReasonError('')
  }

  async function handleConfirmCancel() {
    if (!reason.trim()) {
      setReasonError('Vui lòng nhập lý do hủy')
      return
    }
    if (reason.trim().length < 10) {
      setReasonError('Lý do phải có ít nhất 10 ký tự')
      return
    }
    setIsCancelling(true)
    try {
      await onCancel(appointment!.maLH, reason.trim())
      onCancelSuccess()
      handleClose()
    } catch (err) {
      setReasonError(err instanceof Error ? err.message : 'Không thể hủy lịch hẹn')
    } finally {
      setIsCancelling(false)
    }
  }

  // ── Detail mode ───────────────────────────────────────────────────────────
  if (mode === 'detail') {
    return (
      <Dialog open={open} onOpenChange={(o) => { if (!o) handleClose() }}>
        <DialogContent className="max-w-lg p-0 gap-0 overflow-hidden">

          {/* Header */}
          <DialogHeader className="px-5 pt-5 pb-4 border-b border-slate-100 bg-gradient-to-r from-slate-50 to-blue-50">
            <div className="flex items-start gap-3">
              {/* Avatar */}
              <div className="w-11 h-11 rounded-xl bg-blue-600 flex items-center justify-center text-white font-bold text-sm shrink-0 shadow-md shadow-blue-200">
                {initials(appointment.benhNhan?.hoTen ?? appointment.maBN)}
              </div>
              <div className="flex-1 min-w-0">
                <DialogTitle className="text-sm font-bold text-slate-800 leading-tight">
                  {appointment.benhNhan?.hoTen ?? appointment.maBN}
                </DialogTitle>
                <div className="flex items-center gap-2 mt-1.5 flex-wrap">
                  <span className={cn('px-2 py-0.5 rounded-full text-[11px] font-semibold', status.badge)}>
                    {status.label}
                  </span>
                  <span className="text-[11px] font-mono text-slate-400">{appointment.maLH}</span>
                </div>
              </div>
            </div>
          </DialogHeader>

          {/* Body */}
          <div className="px-5 py-3">
            <InfoRow
              icon={Calendar}
              label="Thời gian"
              value={
                <span>
                  {formatDate(appointment.ngayGio)}{' '}
                  <span className="font-semibold text-blue-600">
                    {formatTime(appointment.ngayGio)} – {endTime(appointment.ngayGio, appointment.thoiGianDuKien)}
                  </span>
                  <span className="text-slate-400 ml-1">({appointment.thoiGianDuKien} phút)</span>
                </span>
              }
            />
            <InfoRow
              icon={Stethoscope}
              label="Bác sĩ phụ trách"
              value={
                appointment.nhanVien
                  ? `${appointment.nhanVien.hoTen} · ${appointment.nhanVien.chucVu}`
                  : appointment.maNV
              }
            />
            <InfoRow
              icon={FileText}
              label="Loại dịch vụ"
              value={appointment.loaiDichVu}
            />
            <InfoRow
              icon={Clock}
              label="Triệu chứng / Lý do khám"
              value={appointment.trieuChung}
            />
            <InfoRow
              icon={MessageSquare}
              label="Ghi chú"
              value={appointment.ghiChu}
            />
            {appointment.benhNhan?.soDienThoai && (
              <InfoRow
                icon={User}
                label="Số điện thoại bệnh nhân"
                value={appointment.benhNhan.soDienThoai}
              />
            )}
          </div>

          {/* Footer */}
          <DialogFooter className="px-5 py-3 border-t border-slate-100 bg-slate-50 flex-row flex-wrap gap-2">
            <Button variant="ghost" size="sm" className="h-8 text-xs" onClick={handleClose}>
              Đóng
            </Button>
            <div className="flex-1" />

            {/* Confirm — only for CHO_KHAM */}
            {appointment.trangThai === 'CHO_KHAM' && onConfirm && (
              <Button
                variant="outline"
                size="sm"
                className="h-8 text-xs gap-1.5 text-green-700 border-green-200 hover:bg-green-50"
                onClick={() => { onConfirm(appointment); handleClose() }}
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                Xác nhận
              </Button>
            )}

            {/* Remind — CHO_KHAM or DANG_KHAM */}
            {canCancel && onRemind && (
              <Button
                variant="outline"
                size="sm"
                className="h-8 text-xs gap-1.5 text-blue-600 border-blue-200 hover:bg-blue-50"
                onClick={() => { onRemind(appointment); handleClose() }}
              >
                <BellRing className="w-3.5 h-3.5" />
                Nhắc lịch
              </Button>
            )}

            {/* Cancel */}
            {canCancel && (
              <Button
                variant="outline"
                size="sm"
                className="h-8 text-xs gap-1.5 text-red-600 border-red-200 hover:bg-red-50 hover:border-red-300"
                onClick={handleGoCancel}
              >
                <XCircle className="w-3.5 h-3.5" />
                Hủy lịch
              </Button>
            )}

            <Button
              size="sm"
              className="h-8 text-xs gap-1.5"
              onClick={() => { onEdit(appointment); handleClose() }}
            >
              <Pencil className="w-3.5 h-3.5" />
              Chỉnh sửa
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    )
  }

  // ── Cancel mode ───────────────────────────────────────────────────────────
  return (
    <Dialog open={open} onOpenChange={(o) => { if (!o) handleClose() }}>
      <DialogContent className="max-w-md p-0 gap-0 overflow-hidden">

        {/* Header */}
        <DialogHeader className="px-5 pt-5 pb-4 border-b border-red-100 bg-red-50">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setMode('detail')}
              className="w-7 h-7 rounded-lg flex items-center justify-center text-red-400 hover:bg-red-100 transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <DialogTitle className="text-sm font-bold text-red-700 flex items-center gap-2">
              <XCircle className="w-4 h-4 text-red-500" />
              Hủy lịch hẹn
            </DialogTitle>
          </div>
        </DialogHeader>

        <div className="px-5 py-4 space-y-4">

          {/* Patient chip */}
          <div className="flex items-center gap-3 rounded-lg bg-slate-50 border border-slate-200 px-3 py-2.5">
            <div className="w-9 h-9 rounded-lg bg-slate-600 flex items-center justify-center text-white text-xs font-bold shrink-0">
              {initials(appointment.benhNhan?.hoTen ?? appointment.maBN)}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-slate-700">
                {appointment.benhNhan?.hoTen ?? appointment.maBN}
              </p>
              <p className="text-[11px] text-slate-400">
                {formatDate(appointment.ngayGio)} · {formatTime(appointment.ngayGio)}
                {appointment.loaiDichVu && ` · ${appointment.loaiDichVu}`}
              </p>
            </div>
          </div>

          {/* Warning */}
          <div className="rounded-lg border border-orange-200 bg-orange-50 p-3 flex items-start gap-2.5">
            <AlertTriangle className="w-4 h-4 text-orange-500 shrink-0 mt-0.5" />
            <p className="text-xs text-orange-700 leading-relaxed">
              Lịch hẹn sẽ bị đánh dấu <span className="font-bold">Vắng mặt / Hủy</span>.
              Hành động này không thể hoàn tác. Lý do hủy sẽ được ghi vào hồ sơ.
            </p>
          </div>

          {/* Reason */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Lý do hủy lịch hẹn <span className="text-red-500">*</span>
            </label>
            <Textarea
              rows={3}
              className={cn('text-xs resize-none', reasonError && 'border-red-400')}
              placeholder="VD: Bệnh nhân gọi điện xin hủy do bận công việc đột xuất, bệnh nhân sẽ đặt lại sau..."
              value={reason}
              onChange={(e) => {
                setReason(e.target.value)
                if (reasonError) setReasonError('')
              }}
            />
            {reasonError
              ? <p className="text-[11px] text-red-500 mt-1">{reasonError}</p>
              : <p className="text-[10px] text-slate-400 mt-1">Tối thiểu 10 ký tự · {reason.trim().length} ký tự</p>
            }
          </div>
        </div>

        {/* Footer */}
        <DialogFooter className="px-5 py-3 border-t border-slate-100 bg-slate-50">
          <Button
            variant="ghost"
            size="sm"
            className="h-8 text-xs"
            onClick={() => setMode('detail')}
            disabled={isCancelling}
          >
            Quay lại
          </Button>
          <Button
            size="sm"
            variant="destructive"
            className="h-8 text-xs gap-1.5"
            onClick={handleConfirmCancel}
            disabled={isCancelling}
          >
            {isCancelling
              ? <><Loader2 className="w-3.5 h-3.5 animate-spin" />Đang hủy...</>
              : <><CheckCircle2 className="w-3.5 h-3.5" />Xác nhận hủy lịch</>
            }
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
