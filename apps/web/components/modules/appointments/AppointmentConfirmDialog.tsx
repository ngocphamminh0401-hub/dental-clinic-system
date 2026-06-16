'use client'

import { useState } from 'react'
import { CheckCircle2, Loader2, Calendar, Clock, User, Stethoscope } from 'lucide-react'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { cn } from '@/lib/utils'
import type { AppointmentItem } from '@/types/appointment'

function fmt(iso: string) {
  return new Date(iso).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit', hour12: false })
}
function fmtDate(iso: string) {
  return new Date(iso).toLocaleDateString('vi-VN', { weekday: 'long', day: '2-digit', month: '2-digit', year: 'numeric' })
}

interface AppointmentConfirmDialogProps {
  open: boolean
  appointment: AppointmentItem | null
  onClose: () => void
  onConfirm: (maLH: string, ghiChu?: string) => Promise<void>
}

export function AppointmentConfirmDialog({
  open, appointment, onClose, onConfirm,
}: AppointmentConfirmDialogProps) {
  const [note, setNote] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  if (!appointment) return null

  function handleClose() {
    setNote(''); setError(''); onClose()
  }

  async function handleSubmit() {
    setLoading(true); setError('')
    try {
      await onConfirm(appointment!.maLH, note.trim() || undefined)
      handleClose()
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Không thể xác nhận lịch hẹn')
    } finally {
      setLoading(false)
    }
  }

  const end = new Date(new Date(appointment.ngayGio).getTime() + appointment.thoiGianDuKien * 60_000)

  return (
    <Dialog open={open} onOpenChange={(o) => { if (!o) handleClose() }}>
      <DialogContent className="max-w-md p-0 gap-0 overflow-hidden">

        <DialogHeader className="px-5 pt-5 pb-4 border-b border-green-100 bg-green-50">
          <DialogTitle className="text-sm font-bold text-green-800 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-green-500" />
            Xác nhận lịch hẹn
          </DialogTitle>
          <p className="text-xs text-green-700 mt-0.5">
            Xác nhận bệnh nhân sẽ đến đúng hẹn
          </p>
        </DialogHeader>

        <div className="px-5 py-4 space-y-4">
          {/* Appointment card */}
          <div className="rounded-xl border border-slate-200 bg-slate-50 divide-y divide-slate-100">
            <div className="flex items-center gap-3 px-3 py-2.5">
              <User className="w-4 h-4 text-slate-400 shrink-0" />
              <div>
                <p className="text-xs font-bold text-slate-700">
                  {appointment.benhNhan?.hoTen ?? appointment.maBN}
                </p>
                {appointment.benhNhan?.soDienThoai && (
                  <p className="text-[11px] text-slate-400 font-mono">{appointment.benhNhan.soDienThoai}</p>
                )}
              </div>
            </div>
            <div className="flex items-center gap-3 px-3 py-2">
              <Calendar className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <p className="text-xs text-slate-600">{fmtDate(appointment.ngayGio)}</p>
            </div>
            <div className="flex items-center gap-3 px-3 py-2">
              <Clock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <p className="text-xs text-slate-600 font-semibold text-blue-600">
                {fmt(appointment.ngayGio)} – {fmt(end.toISOString())}
                <span className="text-slate-400 font-normal ml-1">({appointment.thoiGianDuKien} phút)</span>
              </p>
            </div>
            <div className="flex items-center gap-3 px-3 py-2">
              <Stethoscope className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <p className="text-xs text-slate-600">
                {appointment.nhanVien?.hoTen ?? appointment.maNV}
                {appointment.loaiDichVu && <> · <span className="text-slate-500">{appointment.loaiDichVu}</span></>}
              </p>
            </div>
          </div>

          {/* Optional note */}
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1.5">
              Ghi chú xác nhận <span className="text-slate-400 font-normal">(tùy chọn)</span>
            </label>
            <Textarea
              rows={2}
              className="text-xs resize-none"
              placeholder="VD: Đã gọi điện, bệnh nhân xác nhận sẽ đến đúng giờ..."
              value={note}
              onChange={(e) => setNote(e.target.value)}
            />
          </div>

          {error && (
            <p className="text-[11px] text-red-500 bg-red-50 border border-red-200 rounded px-3 py-2">
              {error}
            </p>
          )}
        </div>

        <DialogFooter className="px-5 py-3 border-t border-slate-100 bg-slate-50">
          <Button variant="ghost" size="sm" className="h-8 text-xs" onClick={handleClose} disabled={loading}>
            Hủy bỏ
          </Button>
          <Button
            size="sm"
            className={cn('h-8 text-xs gap-1.5 bg-green-600 hover:bg-green-700')}
            onClick={handleSubmit}
            disabled={loading}
          >
            {loading
              ? <><Loader2 className="w-3.5 h-3.5 animate-spin" />Đang xác nhận...</>
              : <><CheckCircle2 className="w-3.5 h-3.5" />Xác nhận lịch hẹn</>
            }
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
