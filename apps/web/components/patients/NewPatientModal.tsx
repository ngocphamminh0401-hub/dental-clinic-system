'use client'

import { useState } from 'react'
import {
  User, Phone, Mail, MapPin, Briefcase, Heart,
  Stethoscope, AlertCircle, Pill, Loader2, UserPlus,
} from 'lucide-react'
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select'
import { cn } from '@/lib/utils'

// ─── Types ────────────────────────────────────────────────────────────────────

interface PatientFormData {
  // Thông tin cá nhân
  hoTen: string
  ngaySinh: string
  gioiTinh: 'Nam' | 'Nu' | 'Khac' | ''
  soDienThoai: string
  email: string
  diaChi: string
  ngheNghiep: string
  nguonKhachHang: string
  // Liên hệ khẩn cấp
  nguoiLienHe: string
  sdtNguoiLienHe: string
  // Tiền sử bệnh
  loaiBenh: string
  moTa: string
  diUng: string
  dangDieuTri: string
  thuocDangDung: string
}

interface NewPatientModalProps {
  open: boolean
  onClose: () => void
  onSubmit: (data: PatientFormData) => Promise<void>
}

type Tab = 'profile' | 'medical'

// ─── Validation ───────────────────────────────────────────────────────────────

function validate(data: PatientFormData): Record<string, string> {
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

// ─── Section label ────────────────────────────────────────────────────────────

function SectionTitle({ icon: Icon, title }: { icon: React.ElementType; title: string }) {
  return (
    <div className="flex items-center gap-2 mb-3 pb-2 border-b border-slate-100">
      <Icon className="w-3.5 h-3.5 text-blue-500" />
      <span className="text-xs font-bold uppercase tracking-wider text-slate-500">{title}</span>
    </div>
  )
}

// ─── Field wrapper ────────────────────────────────────────────────────────────

function Field({
  label, required, error, children,
}: {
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

// ─── NewPatientModal ──────────────────────────────────────────────────────────

const CUSTOMER_SOURCES = [
  'Facebook', 'Công cụ tìm kiếm', 'Website', 'Người thân, bạn bè', 'Diễn đàn', 'Khác',
]

const EMPTY_FORM: PatientFormData = {
  hoTen: '', ngaySinh: '', gioiTinh: '', soDienThoai: '', email: '',
  diaChi: '', ngheNghiep: '', nguonKhachHang: '', nguoiLienHe: '', sdtNguoiLienHe: '',
  loaiBenh: '', moTa: '', diUng: '', dangDieuTri: '', thuocDangDung: '',
}

export function NewPatientModal({ open, onClose, onSubmit }: NewPatientModalProps) {
  const [tab, setTab] = useState<Tab>('profile')
  const [form, setForm] = useState<PatientFormData>(EMPTY_FORM)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [submitting, setSubmitting] = useState(false)

  function set(field: keyof PatientFormData, value: string) {
    setForm((f) => ({ ...f, [field]: value }))
    if (errors[field]) setErrors((e) => { const n = { ...e }; delete n[field]; return n })
  }

  function handleClose() {
    setForm(EMPTY_FORM)
    setErrors({})
    setTab('profile')
    onClose()
  }

  async function handleSubmit() {
    const errs = validate(form)
    if (Object.keys(errs).length > 0) {
      setErrors(errs)
      // Nếu lỗi ở tab profile thì chuyển sang đó
      const profileFields = ['hoTen', 'gioiTinh', 'soDienThoai', 'email']
      if (profileFields.some((f) => errs[f])) setTab('profile')
      return
    }
    setSubmitting(true)
    try {
      await onSubmit(form)
      handleClose()
    } finally {
      setSubmitting(false)
    }
  }

  const hasMedicalData = form.loaiBenh || form.moTa || form.diUng || form.dangDieuTri || form.thuocDangDung

  return (
    <Dialog open={open} onOpenChange={(o) => { if (!o) handleClose() }}>
      <DialogContent className="max-w-2xl p-0 gap-0 overflow-hidden">

        {/* Header */}
        <DialogHeader className="px-5 pt-5 pb-0">
          <DialogTitle className="flex items-center gap-2 text-base">
            <div className="w-7 h-7 rounded-lg bg-blue-100 flex items-center justify-center">
              <UserPlus className="w-4 h-4 text-blue-600" />
            </div>
            Thêm bệnh nhân mới
          </DialogTitle>
        </DialogHeader>

        {/* Tabs */}
        <div className="flex border-b border-slate-200 mt-4 px-5">
          {([
            { id: 'profile', label: 'Hồ sơ cá nhân', icon: User },
            { id: 'medical', label: 'Tiền sử bệnh', icon: Stethoscope },
          ] as const).map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setTab(id)}
              className={cn(
                'flex items-center gap-1.5 px-4 py-2.5 text-xs font-medium border-b-2 transition-colors -mb-px',
                tab === id
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-slate-500 hover:text-slate-700',
                id === 'medical' && hasMedicalData && tab !== 'medical' && 'text-green-600',
              )}
            >
              <Icon className="w-3.5 h-3.5" />
              {label}
              {id === 'medical' && hasMedicalData && (
                <span className="w-1.5 h-1.5 rounded-full bg-green-500 ml-0.5" />
              )}
            </button>
          ))}
        </div>

        {/* Body */}
        <div className="overflow-y-auto max-h-[60vh] px-5 py-4">

          {/* ── Tab: Hồ sơ cá nhân ────────────────────────────────────────── */}
          {tab === 'profile' && (
            <div className="space-y-5">

              {/* Thông tin cá nhân */}
              <div>
                <SectionTitle icon={User} title="Thông tin cá nhân" />
                <div className="grid grid-cols-2 gap-3">
                  <div className="col-span-2">
                    <Field label="Họ và tên" required error={errors.hoTen}>
                      <Input
                        className={cn('h-8 text-xs mt-0.5', errors.hoTen && 'border-red-400')}
                        placeholder="Nguyễn Văn A"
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
                    <Select
                      value={form.gioiTinh}
                      onValueChange={(v) => set('gioiTinh', v)}
                    >
                      <SelectTrigger className={cn('h-8 text-xs mt-0.5', errors.gioiTinh && 'border-red-400')}>
                        <SelectValue placeholder="Chọn giới tính" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Nam" className="text-xs">Nam</SelectItem>
                        <SelectItem value="Nu" className="text-xs">Nữ</SelectItem>
                        <SelectItem value="Khac" className="text-xs">Khác</SelectItem>
                      </SelectContent>
                    </Select>
                    {errors.gioiTinh && (
                      <p className="text-[10px] text-red-500 mt-1">{errors.gioiTinh}</p>
                    )}
                  </Field>

                  <Field label="Số điện thoại" error={errors.soDienThoai}>
                    <div className="relative mt-0.5">
                      <Phone className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3 h-3 text-slate-400" />
                      <Input
                        className={cn('h-8 text-xs pl-7 font-mono', errors.soDienThoai && 'border-red-400')}
                        placeholder="0912345678"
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
                        placeholder="example@email.com"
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
                          placeholder="Số nhà, đường, quận/huyện, tỉnh/thành"
                          value={form.diaChi}
                          onChange={(e) => set('diaChi', e.target.value)}
                        />
                      </div>
                    </Field>
                  </div>

                  <div>
                    <Field label="Nghề nghiệp">
                      <div className="relative mt-0.5">
                        <Briefcase className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3 h-3 text-slate-400" />
                        <Input
                          className="h-8 text-xs pl-7"
                          placeholder="Kỹ sư, giáo viên, nội trợ..."
                          value={form.ngheNghiep}
                          onChange={(e) => set('ngheNghiep', e.target.value)}
                        />
                      </div>
                    </Field>
                  </div>

                  <div>
                    <Field label="Nguồn khách hàng">
                      <Select
                        value={form.nguonKhachHang}
                        onValueChange={(v) => set('nguonKhachHang', v)}
                      >
                        <SelectTrigger className="h-8 text-xs mt-0.5">
                          <SelectValue placeholder="Biết đến phòng khám qua..." />
                        </SelectTrigger>
                        <SelectContent>
                          {CUSTOMER_SOURCES.map((s) => (
                            <SelectItem key={s} value={s} className="text-xs">{s}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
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
                      placeholder="Tên người thân"
                      value={form.nguoiLienHe}
                      onChange={(e) => set('nguoiLienHe', e.target.value)}
                    />
                  </Field>
                  <Field label="SĐT người liên hệ">
                    <div className="relative mt-0.5">
                      <Phone className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3 h-3 text-slate-400" />
                      <Input
                        className="h-8 text-xs pl-7 font-mono"
                        placeholder="0912345678"
                        value={form.sdtNguoiLienHe}
                        onChange={(e) => set('sdtNguoiLienHe', e.target.value)}
                      />
                    </div>
                  </Field>
                </div>
              </div>

            </div>
          )}

          {/* ── Tab: Tiền sử bệnh ─────────────────────────────────────────── */}
          {tab === 'medical' && (
            <div className="space-y-5">

              <div>
                <SectionTitle icon={Stethoscope} title="Bệnh lý nền & Tiền sử" />
                <div className="space-y-3">
                  <Field label="Loại bệnh / Nhóm bệnh lý">
                    <Input
                      className="h-8 text-xs mt-0.5"
                      placeholder="VD: Tiểu đường, Tim mạch, Huyết áp..."
                      value={form.loaiBenh}
                      onChange={(e) => set('loaiBenh', e.target.value)}
                    />
                  </Field>

                  <Field label="Mô tả chi tiết">
                    <Textarea
                      className="text-xs mt-0.5 min-h-[72px] resize-none"
                      placeholder="Mô tả tình trạng bệnh, thời gian mắc, mức độ..."
                      value={form.moTa}
                      onChange={(e) => set('moTa', e.target.value)}
                    />
                  </Field>

                  <Field label="Đang điều trị tại">
                    <Input
                      className="h-8 text-xs mt-0.5"
                      placeholder="Tên cơ sở y tế hoặc bác sĩ điều trị"
                      value={form.dangDieuTri}
                      onChange={(e) => set('dangDieuTri', e.target.value)}
                    />
                  </Field>

                  <Field label="Thuốc đang sử dụng">
                    <Textarea
                      className="text-xs mt-0.5 min-h-[60px] resize-none"
                      placeholder="Liệt kê các thuốc đang dùng, mỗi loại cách nhau bằng dấu phẩy"
                      value={form.thuocDangDung}
                      onChange={(e) => set('thuocDangDung', e.target.value)}
                    />
                  </Field>
                </div>
              </div>

              {/* Dị ứng */}
              <div>
                <SectionTitle icon={AlertCircle} title="Dị ứng & Phản ứng thuốc" />
                <div className="rounded-lg border border-red-100 bg-red-50 p-3">
                  <div className="flex items-start gap-2 mb-2.5">
                    <Pill className="w-3.5 h-3.5 text-red-500 shrink-0 mt-0.5" />
                    <p className="text-[11px] text-red-600 leading-relaxed">
                      Ghi nhận đầy đủ để hệ thống cảnh báo dị ứng khi kê đơn.
                      Nhập tên thuốc/chất gây dị ứng, cách nhau bằng dấu phẩy.
                    </p>
                  </div>
                  <Field label="Dị ứng với (thuốc / thực phẩm / khác)">
                    <Textarea
                      className="text-xs mt-0.5 min-h-[68px] resize-none border-red-200 focus-visible:ring-red-300"
                      placeholder="VD: Penicillin, Amoxicillin, Aspirin, hải sản..."
                      value={form.diUng}
                      onChange={(e) => set('diUng', e.target.value)}
                    />
                  </Field>
                </div>
              </div>

            </div>
          )}

        </div>

        {/* Footer */}
        <DialogFooter className="px-5 py-3 border-t border-slate-100 bg-slate-50">
          <div className="flex items-center justify-between w-full">
            {/* Tab navigation hint */}
            <p className="text-[10px] text-slate-400">
              {tab === 'profile'
                ? 'Tiếp theo: thêm tiền sử bệnh (không bắt buộc)'
                : 'Quay lại để kiểm tra thông tin cá nhân'}
            </p>
            <div className="flex gap-2">
              <Button variant="ghost" size="sm" className="h-8 text-xs" onClick={handleClose} disabled={submitting}>
                Hủy
              </Button>
              {tab === 'profile' && (
                <Button
                  variant="outline"
                  size="sm"
                  className="h-8 text-xs"
                  onClick={() => setTab('medical')}
                >
                  Tiếp → Tiền sử
                </Button>
              )}
              <Button
                size="sm"
                className="h-8 text-xs gap-1.5"
                onClick={handleSubmit}
                disabled={submitting}
              >
                {submitting ? (
                  <><Loader2 className="w-3.5 h-3.5 animate-spin" />Đang lưu...</>
                ) : (
                  <><UserPlus className="w-3.5 h-3.5" />Lưu bệnh nhân</>
                )}
              </Button>
            </div>
          </div>
        </DialogFooter>

      </DialogContent>
    </Dialog>
  )
}
