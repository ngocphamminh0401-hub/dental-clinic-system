'use client'

import { useEffect, useState } from 'react'
import {
  User, Phone, Mail, MapPin, Briefcase, Heart, Loader2, Save,
} from 'lucide-react'
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select'
import { cn } from '@/lib/utils'
import type { Patient } from '@/types/patient'

// ─── Types ────────────────────────────────────────────────────────────────────

interface EditFormData {
  hoTen: string
  ngaySinh: string
  gioiTinh: 'Nam' | 'Nu' | 'Khac' | ''
  soDienThoai: string
  email: string
  diaChi: string
  ngheNghiep: string
  nguoiLienHe: string
  sdtNguoiLienHe: string
}

interface EditPatientModalProps {
  open: boolean
  patient: Patient | null
  onClose: () => void
  onSubmit: (maBN: string, data: Omit<EditFormData, 'gioiTinh'> & { gioiTinh: 'Nam' | 'Nu' | 'Khac' }) => Promise<void>
}

// ─── Validation ───────────────────────────────────────────────────────────────

function validate(data: EditFormData): Record<string, string> {
  const errors: Record<string, string> = {}
  if (!data.hoTen.trim()) errors.hoTen = 'Vui lòng nhập họ tên'
  else if (data.hoTen.trim().length < 2) errors.hoTen = 'Họ tên tối thiểu 2 ký tự'
  if (!data.gioiTinh) errors.gioiTinh = 'Vui lòng chọn giới tính'
  if (data.soDienThoai && !/^(0[3|5|7|8|9])+([0-9]{8})\b$/.test(data.soDienThoai)) {
    errors.soDienThoai = 'SĐT không hợp lệ (VD: 0912345678)'
  }
  if (data.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
    errors.email = 'Email không hợp lệ'
  }
  return errors
}

// ─── Field wrapper ────────────────────────────────────────────────────────────

function Field({ label, required, error, children }: {
  label: string; required?: boolean; error?: string; children: React.ReactNode
}) {
  return (
    <div>
      <Label className="text-[11px] text-slate-500 mb-1 block">
        {label}{required && <span className="text-red-500 ml-0.5">*</span>}
      </Label>
      {children}
      {error && <p className="text-[10px] text-red-500 mt-1">{error}</p>}
    </div>
  )
}

// ─── SectionTitle ─────────────────────────────────────────────────────────────

function SectionTitle({ icon: Icon, title }: { icon: React.ElementType; title: string }) {
  return (
    <div className="flex items-center gap-2 mb-3 pb-2 border-b border-slate-100">
      <Icon className="w-3.5 h-3.5 text-blue-500" />
      <span className="text-xs font-bold uppercase tracking-wider text-slate-500">{title}</span>
    </div>
  )
}

// ─── EditPatientModal ─────────────────────────────────────────────────────────

export function EditPatientModal({ open, patient, onClose, onSubmit }: EditPatientModalProps) {
  const [form, setForm] = useState<EditFormData>({
    hoTen: '', ngaySinh: '', gioiTinh: '', soDienThoai: '', email: '',
    diaChi: '', ngheNghiep: '', nguoiLienHe: '', sdtNguoiLienHe: '',
  })
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [submitting, setSubmitting] = useState(false)

  // Pre-fill form when patient changes
  useEffect(() => {
    if (patient) {
      setForm({
        hoTen: patient.hoTen,
        ngaySinh: patient.ngaySinh ? patient.ngaySinh.split('T')[0] : '',
        gioiTinh: patient.gioiTinh,
        soDienThoai: patient.soDienThoai ?? '',
        email: patient.email ?? '',
        diaChi: patient.diaChi ?? '',
        ngheNghiep: patient.ngheNghiep ?? '',
        nguoiLienHe: patient.nguoiLienHe ?? '',
        sdtNguoiLienHe: patient.sdtNguoiLienHe ?? '',
      })
      setErrors({})
    }
  }, [patient, open])

  function set(field: keyof EditFormData, value: string) {
    setForm((f) => ({ ...f, [field]: value }))
    if (errors[field]) setErrors((e) => { const n = { ...e }; delete n[field]; return n })
  }

  function handleClose() {
    setErrors({})
    onClose()
  }

  async function handleSubmit() {
    const errs = validate(form)
    if (Object.keys(errs).length > 0) { setErrors(errs); return }
    if (!patient || !form.gioiTinh) return

    setSubmitting(true)
    try {
      await onSubmit(patient.maBN, {
        ...form,
        gioiTinh: form.gioiTinh as 'Nam' | 'Nu' | 'Khac',
      })
      handleClose()
    } finally {
      setSubmitting(false)
    }
  }

  if (!patient) return null

  return (
    <Dialog open={open} onOpenChange={(o) => { if (!o) handleClose() }}>
      <DialogContent className="max-w-2xl p-0 gap-0 overflow-hidden">

        {/* Header */}
        <DialogHeader className="px-5 pt-5 pb-4 border-b border-slate-100">
          <DialogTitle className="flex items-center gap-2 text-base">
            <div className="w-7 h-7 rounded-lg bg-amber-100 flex items-center justify-center">
              <User className="w-4 h-4 text-amber-600" />
            </div>
            Chỉnh sửa thông tin — {patient.hoTen}
            <span className="ml-auto text-xs font-mono text-slate-400">{patient.maBN}</span>
          </DialogTitle>
        </DialogHeader>

        {/* Body */}
        <div className="overflow-y-auto max-h-[65vh] px-5 py-4 space-y-5">

          {/* Thông tin cá nhân */}
          <div>
            <SectionTitle icon={User} title="Thông tin cá nhân" />
            <div className="grid grid-cols-2 gap-3">
              <div className="col-span-2">
                <Field label="Họ và tên" required error={errors.hoTen}>
                  <Input
                    className={cn('h-8 text-xs mt-0.5', errors.hoTen && 'border-red-400')}
                    value={form.hoTen}
                    onChange={(e) => set('hoTen', e.target.value)}
                  />
                </Field>
              </div>

              <Field label="Ngày sinh">
                <Input
                  className="h-8 text-xs mt-0.5"
                  type="date"
                  value={form.ngaySinh}
                  onChange={(e) => set('ngaySinh', e.target.value)}
                />
              </Field>

              <Field label="Giới tính" required error={errors.gioiTinh}>
                <Select value={form.gioiTinh} onValueChange={(v) => set('gioiTinh', v)}>
                  <SelectTrigger className={cn('h-8 text-xs mt-0.5', errors.gioiTinh && 'border-red-400')}>
                    <SelectValue placeholder="Chọn giới tính" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Nam" className="text-xs">Nam</SelectItem>
                    <SelectItem value="Nu" className="text-xs">Nữ</SelectItem>
                    <SelectItem value="Khac" className="text-xs">Khác</SelectItem>
                  </SelectContent>
                </Select>
                {errors.gioiTinh && <p className="text-[10px] text-red-500 mt-1">{errors.gioiTinh}</p>}
              </Field>

              <Field label="Số điện thoại" error={errors.soDienThoai}>
                <div className="relative mt-0.5">
                  <Phone className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3 h-3 text-slate-400" />
                  <Input
                    className={cn('h-8 text-xs pl-7 font-mono', errors.soDienThoai && 'border-red-400')}
                    value={form.soDienThoai}
                    onChange={(e) => set('soDienThoai', e.target.value)}
                  />
                </div>
              </Field>

              <Field label="Email" error={errors.email}>
                <div className="relative mt-0.5">
                  <Mail className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3 h-3 text-slate-400" />
                  <Input
                    className={cn('h-8 text-xs pl-7', errors.email && 'border-red-400')}
                    type="email"
                    value={form.email}
                    onChange={(e) => set('email', e.target.value)}
                  />
                </div>
              </Field>

              <div className="col-span-2">
                <Field label="Địa chỉ">
                  <div className="relative mt-0.5">
                    <MapPin className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3 h-3 text-slate-400" />
                    <Input
                      className="h-8 text-xs pl-7"
                      value={form.diaChi}
                      onChange={(e) => set('diaChi', e.target.value)}
                    />
                  </div>
                </Field>
              </div>

              <div className="col-span-2">
                <Field label="Nghề nghiệp">
                  <div className="relative mt-0.5">
                    <Briefcase className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3 h-3 text-slate-400" />
                    <Input
                      className="h-8 text-xs pl-7"
                      value={form.ngheNghiep}
                      onChange={(e) => set('ngheNghiep', e.target.value)}
                    />
                  </div>
                </Field>
              </div>
            </div>
          </div>

          {/* Liên hệ khẩn cấp */}
          <div>
            <SectionTitle icon={Heart} title="Liên hệ khẩn cấp" />
            <div className="grid grid-cols-2 gap-3">
              <Field label="Người liên hệ">
                <Input
                  className="h-8 text-xs mt-0.5"
                  value={form.nguoiLienHe}
                  onChange={(e) => set('nguoiLienHe', e.target.value)}
                />
              </Field>
              <Field label="SĐT người liên hệ">
                <div className="relative mt-0.5">
                  <Phone className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3 h-3 text-slate-400" />
                  <Input
                    className="h-8 text-xs pl-7 font-mono"
                    value={form.sdtNguoiLienHe}
                    onChange={(e) => set('sdtNguoiLienHe', e.target.value)}
                  />
                </div>
              </Field>
            </div>
          </div>

        </div>

        {/* Footer */}
        <DialogFooter className="px-5 py-3 border-t border-slate-100 bg-slate-50">
          <Button variant="ghost" size="sm" className="h-8 text-xs" onClick={handleClose} disabled={submitting}>
            Hủy
          </Button>
          <Button size="sm" className="h-8 text-xs gap-1.5 bg-amber-600 hover:bg-amber-500" onClick={handleSubmit} disabled={submitting}>
            {submitting
              ? <><Loader2 className="w-3.5 h-3.5 animate-spin" />Đang lưu...</>
              : <><Save className="w-3.5 h-3.5" />Lưu thay đổi</>
            }
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
