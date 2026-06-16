'use client'

import { useState } from 'react'
import { BellRing, Loader2, Smartphone, Mail, CheckCircle2, AlertCircle } from 'lucide-react'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import type { AppointmentItem } from '@/types/appointment'

function fmt(iso: string) {
  return new Date(iso).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit', hour12: false })
}
function fmtDate(iso: string) {
  return new Date(iso).toLocaleDateString('vi-VN', { weekday: 'long', day: '2-digit', month: '2-digit' })
}

interface AppointmentRemindDialogProps {
  open: boolean
  appointment: AppointmentItem | null
  onClose: () => void
  onSend: (maLH: string) => Promise<void>
}

export function AppointmentRemindDialog({
  open, appointment, onClose, onSend,
}: AppointmentRemindDialogProps) {
  const [loading, setLoading] = useState(false)
  const [done, setDone] = useState(false)
  const [error, setError] = useState('')

  if (!appointment) return null

  function handleClose() {
    setDone(false); setError(''); onClose()
  }

  async function handleSend() {
    setLoading(true); setError('')
    try {
      await onSend(appointment!.maLH)
      setDone(true)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Không thể gửi nhắc lịch')
    } finally {
      setLoading(false)
    }
  }

  const hasSdt = !!appointment.benhNhan?.soDienThoai
  const reminderContent = `Nhắc lịch hẹn: Bệnh nhân ${appointment.benhNhan?.hoTen ?? appointment.maBN} có lịch khám lúc ${fmt(appointment.ngayGio)} ngày ${fmtDate(appointment.ngayGio)} với ${appointment.nhanVien?.hoTen ?? 'bác sĩ'}${appointment.loaiDichVu ? ` — ${appointment.loaiDichVu}` : ''}. Vui lòng đến đúng giờ.`

  return (
    <Dialog open={open} onOpenChange={(o) => { if (!o) handleClose() }}>
      <DialogContent className="max-w-md p-0 gap-0 overflow-hidden">

        <DialogHeader className="px-5 pt-5 pb-4 border-b border-blue-100 bg-blue-50">
          <DialogTitle className="text-sm font-bold text-blue-800 flex items-center gap-2">
            <BellRing className="w-4 h-4 text-blue-500" />
            Gửi nhắc lịch hẹn
          </DialogTitle>
          <p className="text-xs text-blue-700 mt-0.5">
            Gửi thông báo nhắc nhở đến bệnh nhân
          </p>
        </DialogHeader>

        <div className="px-5 py-4 space-y-4">

          {done ? (
            /* ── Success state ── */
            <div className="flex flex-col items-center gap-3 py-4 text-center">
              <div className="w-12 h-12 rounded-full bg-green-100 flex items-center justify-center">
                <CheckCircle2 className="w-6 h-6 text-green-500" />
              </div>
              <div>
                <p className="text-sm font-semibold text-slate-700">Đã gửi nhắc lịch</p>
                <p className="text-xs text-slate-500 mt-1">
                  Tin nhắc sẽ được gửi đến bệnh nhân{hasSdt ? ` qua số ${appointment.benhNhan?.soDienThoai}` : ''}.
                </p>
              </div>
            </div>
          ) : (
            <>
              {/* Patient + channel info */}
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 space-y-2.5">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-xs font-bold text-slate-700">{appointment.benhNhan?.hoTen ?? appointment.maBN}</p>
                    <p className="text-[11px] text-slate-500">
                      {fmt(appointment.ngayGio)} · {fmtDate(appointment.ngayGio)}
                      {appointment.loaiDichVu && ` · ${appointment.loaiDichVu}`}
                    </p>
                  </div>
                </div>

                {/* Channels */}
                <div className="flex gap-2">
                  <div className={cn(
                    'flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium border',
                    hasSdt
                      ? 'bg-green-50 border-green-200 text-green-700'
                      : 'bg-slate-100 border-slate-200 text-slate-400',
                  )}>
                    <Smartphone className="w-3.5 h-3.5" />
                    SMS {hasSdt ? appointment.benhNhan?.soDienThoai : '(chưa có SĐT)'}
                  </div>
                  <div className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium border bg-slate-100 border-slate-200 text-slate-400">
                    <Mail className="w-3.5 h-3.5" />
                    Email (chưa cấu hình)
                  </div>
                </div>
              </div>

              {/* Preview */}
              <div>
                <p className="text-[11px] font-semibold text-slate-500 uppercase tracking-wide mb-1.5">
                  Nội dung nhắc lịch
                </p>
                <div className="rounded-lg border border-slate-200 bg-white px-3 py-2.5">
                  <p className="text-xs text-slate-600 leading-relaxed">{reminderContent}</p>
                </div>
              </div>

              {!hasSdt && (
                <div className="flex items-start gap-2 rounded-lg bg-amber-50 border border-amber-200 px-3 py-2.5">
                  <AlertCircle className="w-3.5 h-3.5 text-amber-500 shrink-0 mt-0.5" />
                  <p className="text-xs text-amber-700">
                    Bệnh nhân chưa có số điện thoại. Tin nhắn sẽ được xếp vào hàng đợi nhưng không thể gửi qua SMS.
                  </p>
                </div>
              )}

              {error && (
                <p className="text-[11px] text-red-500 bg-red-50 border border-red-200 rounded px-3 py-2">
                  {error}
                </p>
              )}
            </>
          )}
        </div>

        <DialogFooter className="px-5 py-3 border-t border-slate-100 bg-slate-50">
          {done ? (
            <Button size="sm" className="h-8 text-xs" onClick={handleClose}>
              Đóng
            </Button>
          ) : (
            <>
              <Button variant="ghost" size="sm" className="h-8 text-xs" onClick={handleClose} disabled={loading}>
                Hủy bỏ
              </Button>
              <Button
                size="sm"
                className="h-8 text-xs gap-1.5 bg-blue-600 hover:bg-blue-700"
                onClick={handleSend}
                disabled={loading}
              >
                {loading
                  ? <><Loader2 className="w-3.5 h-3.5 animate-spin" />Đang gửi...</>
                  : <><BellRing className="w-3.5 h-3.5" />Gửi nhắc lịch</>
                }
              </Button>
            </>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
