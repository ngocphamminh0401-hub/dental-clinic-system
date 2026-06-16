'use client'

import { useEffect, useMemo, useState } from 'react'
import { z } from 'zod'
import { UserPlus, Search, CheckCircle2, AlertCircle, X, Loader2 } from 'lucide-react'
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { ScrollArea } from '@/components/ui/scroll-area'
import { cn } from '@/lib/utils'
import { usePatientSearch, useCreatePatient } from '@/hooks/use-patients'
import { NewPatientModal } from '@/components/patients/NewPatientModal'
import type { AppointmentFormValues, AppointmentItem, DoctorItem, TrangThaiLichHen } from '@/types/appointment'
import type { CreatePatientPayload } from '@/types/patient'

// ─── Schema & constants ───────────────────────────────────────────────────────

const formSchema = z.object({
  maBN: z.string().min(1, 'Chọn bệnh nhân'),
  maNV: z.string().min(1, 'Chọn bác sĩ'),
  ngay: z.string().min(1, 'Chọn ngày'),
  gio: z.string().min(1, 'Chọn giờ'),
  thoiGianDuKien: z.number().min(5, 'Tối thiểu 5 phút'),
  trangThai: z.enum(['CHO_KHAM', 'DANG_KHAM', 'HOAN_TAT', 'VANG_MAT']),
})

const STATUS_OPTIONS: { value: TrangThaiLichHen; label: string; color: string }[] = [
  { value: 'CHO_KHAM',  label: 'Chờ khám',   color: 'text-amber-600' },
  { value: 'DANG_KHAM', label: 'Đang khám',   color: 'text-blue-600'  },
  { value: 'HOAN_TAT',  label: 'Hoàn tất',    color: 'text-green-600' },
  { value: 'VANG_MAT',  label: 'Vắng mặt',    color: 'text-slate-500' },
]

// ─── PatientSelector ──────────────────────────────────────────────────────────

interface PatientSelectorProps {
  maBN: string
  patientName: string
  error?: string
  onSelect: (maBN: string, hoTen: string) => void
  onClear: () => void
}

function PatientSelector({ maBN, patientName, error, onSelect, onClear }: PatientSelectorProps) {
  const [query, setQuery] = useState('')
  const [showNewModal, setShowNewModal] = useState(false)
  const createPatient = useCreatePatient()
  const { data: results = [], isLoading } = usePatientSearch(query)

  const showDropdown = query.trim().length > 0
  const noResults = !isLoading && showDropdown && results.length === 0

  async function handleCreatePatient(formData: {
    hoTen: string; ngaySinh: string; gioiTinh: string; soDienThoai: string
    email: string; diaChi: string; ngheNghiep: string; nguoiLienHe: string
    sdtNguoiLienHe: string; loaiBenh: string; moTa: string; diUng: string
    dangDieuTri: string; thuocDangDung: string
  }) {
    const hasMedical = formData.loaiBenh || formData.moTa || formData.diUng ||
      formData.dangDieuTri || formData.thuocDangDung
    const payload: CreatePatientPayload = {
      hoTen: formData.hoTen,
      ngaySinh: formData.ngaySinh || '',
      gioiTinh: formData.gioiTinh as 'Nam' | 'Nu' | 'Khac',
      soDienThoai: formData.soDienThoai || '',
      email: formData.email || '',
      diaChi: formData.diaChi || '',
      ngheNghiep: formData.ngheNghiep || '',
      nguoiLienHe: formData.nguoiLienHe || '',
      sdtNguoiLienHe: formData.sdtNguoiLienHe || '',
      nguonKhachHang: '',
      ...(hasMedical ? {
        tienSuBenh: {
          loaiBenh: formData.loaiBenh || undefined,
          moTa: formData.moTa || undefined,
          diUng: formData.diUng || undefined,
          dangDieuTri: formData.dangDieuTri || undefined,
          thuocDangDung: formData.thuocDangDung || undefined,
        },
      } : {}),
    }
    const newPatient = await createPatient.mutateAsync(payload)
    onSelect(newPatient.maBN, newPatient.hoTen)
    setQuery('')
    setShowNewModal(false)
  }

  // If patient already selected — show chip
  if (maBN) {
    return (
      <div className={cn(
        'flex items-center gap-2 rounded-lg border px-3 py-2',
        'border-green-200 bg-green-50',
      )}>
        <CheckCircle2 className="w-4 h-4 text-green-500 shrink-0" />
        <div className="flex-1 min-w-0">
          <p className="text-xs font-semibold text-green-800 truncate">{patientName}</p>
          <p className="text-[10px] text-green-600 font-mono">{maBN}</p>
        </div>
        <button
          type="button"
          onClick={onClear}
          className="text-green-400 hover:text-green-700 transition-colors"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
    )
  }

  return (
    <div className="space-y-1.5">
      {/* Search input */}
      <div className="relative">
        <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400 pointer-events-none" />
        <Input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Tìm tên, SĐT hoặc mã bệnh nhân..."
          className={cn('pl-8 text-xs h-9', error && 'border-red-400')}
        />
        {isLoading && (
          <Loader2 className="absolute right-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400 animate-spin" />
        )}
      </div>

      {/* Dropdown results */}
      {showDropdown && (
        <div className="rounded-lg border border-slate-200 bg-white shadow-lg overflow-hidden">
          <ScrollArea className="max-h-44">
            {isLoading && (
              <div className="px-3 py-2.5 text-xs text-slate-400 flex items-center gap-2">
                <Loader2 className="w-3 h-3 animate-spin" />Đang tìm...
              </div>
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

            {/* No results → offer to create */}
            {noResults && (
              <div className="px-3 py-3 space-y-2">
                <div className="flex items-center gap-2 text-xs text-slate-500">
                  <AlertCircle className="w-3.5 h-3.5 text-amber-500" />
                  Không tìm thấy bệnh nhân <span className="font-semibold">"{query}"</span>
                </div>
                <button
                  type="button"
                  onClick={() => { setShowNewModal(true); setQuery('') }}
                  className={cn(
                    'w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium',
                    'bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 transition-colors',
                  )}
                >
                  <UserPlus className="w-3.5 h-3.5" />
                  Tạo hồ sơ bệnh nhân mới cho &ldquo;{query}&rdquo;
                </button>
              </div>
            )}
          </ScrollArea>
        </div>
      )}

      {error && <p className="text-[11px] text-red-500">{error}</p>}

      {/* Shortcut to create patient without searching */}
      {!showDropdown && (
        <button
          type="button"
          onClick={() => setShowNewModal(true)}
          className="text-[11px] text-blue-500 hover:text-blue-700 underline"
        >
          Bệnh nhân chưa có hồ sơ? Tạo hồ sơ mới →
        </button>
      )}

      {/* New Patient Modal */}
      <NewPatientModal
        open={showNewModal}
        onClose={() => setShowNewModal(false)}
        onSubmit={handleCreatePatient}
      />
    </div>
  )
}

// ─── AppointmentDialog ────────────────────────────────────────────────────────

export function AppointmentDialog({
  open,
  onOpenChange,
  doctors,
  initial,
  prefillStart,
  prefillPatient,
  onSubmit,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  doctors: DoctorItem[]
  initial: AppointmentItem | null
  prefillStart?: Date | null
  prefillPatient?: { maBN: string; hoTen: string } | null
  onSubmit: (values: AppointmentFormValues) => Promise<void>
}) {
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [isSaving, setIsSaving] = useState(false)

  const [form, setForm] = useState({
    maBN: '',
    patientName: '',
    maNV: '',
    ngay: '',
    gio: '',
    loaiDichVu: '',
    trieuChung: '',
    ghiChu: '',
    thoiGianDuKien: 30,
    trangThai: 'CHO_KHAM' as TrangThaiLichHen,
  })

  // Pre-fill on open
  useEffect(() => {
    if (!open) return

    if (!initial) {
      setForm((prev) => ({
        ...prev,
        maBN: prefillPatient?.maBN ?? '',
        patientName: prefillPatient?.hoTen ?? '',
        maNV: '',
        loaiDichVu: '',
        trieuChung: '',
        ghiChu: '',
        ngay: prefillStart ? prefillStart.toISOString().slice(0, 10) : new Date().toISOString().slice(0, 10),
        gio: prefillStart ? prefillStart.toISOString().slice(11, 16) : '08:00',
        thoiGianDuKien: 30,
        trangThai: 'CHO_KHAM',
      }))
      setErrors({})
      return
    }

    const start = new Date(initial.ngayGio)
    setForm({
      maBN: initial.maBN,
      patientName: initial.benhNhan?.hoTen ?? '',
      maNV: initial.maNV,
      ngay: start.toISOString().slice(0, 10),
      gio: start.toISOString().slice(11, 16),
      loaiDichVu: initial.loaiDichVu ?? '',
      trieuChung: initial.trieuChung ?? '',
      ghiChu: initial.ghiChu ?? '',
      thoiGianDuKien: initial.thoiGianDuKien,
      trangThai: initial.trangThai,
    })
    setErrors({})
  }, [initial, open, prefillStart, prefillPatient])

  // Prevent useMemo warning — doctors stable
  const sortedDoctors = useMemo(() => doctors, [doctors])

  const set = <K extends keyof typeof form>(key: K, value: (typeof form)[K]) => {
    setForm((f) => ({ ...f, [key]: value }))
    if (errors[key as string]) setErrors((e) => { const n = { ...e }; delete n[key as string]; return n })
  }

  const handleSubmit = async () => {
    setErrors({})
    const parse = formSchema.safeParse({
      maBN: form.maBN, maNV: form.maNV, ngay: form.ngay, gio: form.gio,
      thoiGianDuKien: form.thoiGianDuKien, trangThai: form.trangThai,
    })

    if (!parse.success) {
      const nextErrors: Record<string, string> = {}
      parse.error.issues.forEach((issue) => {
        const key = issue.path[0]
        if (typeof key === 'string') nextErrors[key] = issue.message
      })
      setErrors(nextErrors)
      return
    }

    const ngayGio = new Date(`${form.ngay}T${form.gio}:00`)
    if (Number.isNaN(ngayGio.getTime())) {
      setErrors({ ngay: 'Ngày giờ không hợp lệ' })
      return
    }

    const payload: AppointmentFormValues = {
      maBN: form.maBN,
      maNV: form.maNV,
      ngayGio: ngayGio.toISOString(),
      loaiDichVu: form.loaiDichVu || undefined,
      trieuChung: form.trieuChung || undefined,
      ghiChu: form.ghiChu || undefined,
      thoiGianDuKien: form.thoiGianDuKien,
      trangThai: form.trangThai,
    }

    setIsSaving(true)
    try {
      await onSubmit(payload)
      onOpenChange(false)
    } finally {
      setIsSaving(false)
    }
  }

  const isEdit = !!initial

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl p-0 gap-0 overflow-hidden">

        {/* Header */}
        <DialogHeader className="px-5 pt-5 pb-4 border-b border-slate-100">
          <DialogTitle className="text-base">
            {isEdit ? 'Cập nhật lịch hẹn' : 'Đặt lịch hẹn mới'}
          </DialogTitle>
        </DialogHeader>

        <ScrollArea className="max-h-[70vh]">
          <div className="px-5 py-4 space-y-4">

            {/* ── Bệnh nhân ───────────────────────────────────────────────── */}
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                Bệnh nhân <span className="text-red-500">*</span>
              </label>
              <PatientSelector
                maBN={form.maBN}
                patientName={form.patientName}
                error={errors.maBN}
                onSelect={(maBN, hoTen) => {
                  setForm((f) => ({ ...f, maBN, patientName: hoTen }))
                  if (errors.maBN) setErrors((e) => { const n = { ...e }; delete n.maBN; return n })
                }}
                onClear={() => setForm((f) => ({ ...f, maBN: '', patientName: '' }))}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">

              {/* ── Bác sĩ ─────────────────────────────────────────────── */}
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-600">
                  Bác sĩ phụ trách <span className="text-red-500">*</span>
                </label>
                <Select value={form.maNV} onValueChange={(v) => set('maNV', v)}>
                  <SelectTrigger className={cn('text-xs h-9', errors.maNV && 'border-red-400')}>
                    <SelectValue placeholder="Chọn bác sĩ..." />
                  </SelectTrigger>
                  <SelectContent>
                    {sortedDoctors.map((doc) => (
                      <SelectItem key={doc.maNV} value={doc.maNV} className="text-xs">
                        {doc.hoTen}
                        <span className="text-slate-400 ml-1">({doc.chucVu})</span>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {errors.maNV && <p className="text-[11px] text-red-500">{errors.maNV}</p>}
              </div>

              {/* ── Loại dịch vụ ─────────────────────────────────────── */}
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-600">Loại dịch vụ</label>
                <Input
                  className="text-xs h-9"
                  placeholder="Tẩy trắng, trám răng, nhổ răng..."
                  value={form.loaiDichVu}
                  onChange={(e) => set('loaiDichVu', e.target.value)}
                />
              </div>

              {/* ── Ngày ───────────────────────────────────────────────── */}
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-600">
                  Ngày hẹn <span className="text-red-500">*</span>
                </label>
                <Input
                  type="date"
                  className={cn('text-xs h-9', errors.ngay && 'border-red-400')}
                  value={form.ngay}
                  onChange={(e) => set('ngay', e.target.value)}
                />
                {errors.ngay && <p className="text-[11px] text-red-500">{errors.ngay}</p>}
              </div>

              {/* ── Giờ ────────────────────────────────────────────────── */}
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-600">
                  Giờ hẹn <span className="text-red-500">*</span>
                </label>
                <Input
                  type="time"
                  className={cn('text-xs h-9', errors.gio && 'border-red-400')}
                  value={form.gio}
                  onChange={(e) => set('gio', e.target.value)}
                />
                {errors.gio && <p className="text-[11px] text-red-500">{errors.gio}</p>}
              </div>

              {/* ── Thời gian dự kiến ───────────────────────────────── */}
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-600">
                  Thời gian dự kiến (phút)
                </label>
                <Input
                  type="number"
                  min={5}
                  step={5}
                  className="text-xs h-9"
                  value={form.thoiGianDuKien}
                  onChange={(e) => set('thoiGianDuKien', Number(e.target.value))}
                />
                {errors.thoiGianDuKien && <p className="text-[11px] text-red-500">{errors.thoiGianDuKien}</p>}
              </div>

              {/* ── Trạng thái ─────────────────────────────────────────── */}
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-600">Trạng thái</label>
                <Select value={form.trangThai} onValueChange={(v) => set('trangThai', v as TrangThaiLichHen)}>
                  <SelectTrigger className="text-xs h-9">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {STATUS_OPTIONS.map((opt) => (
                      <SelectItem key={opt.value} value={opt.value} className="text-xs">
                        <span className={opt.color}>{opt.label}</span>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* ── Triệu chứng ────────────────────────────────────────── */}
              <div className="space-y-1.5 col-span-2">
                <label className="block text-xs font-semibold text-slate-600">Triệu chứng / Lý do khám</label>
                <Textarea
                  rows={2}
                  className="text-xs resize-none"
                  placeholder="Mô tả triệu chứng, lý do đặt lịch..."
                  value={form.trieuChung}
                  onChange={(e) => set('trieuChung', e.target.value)}
                />
              </div>

              {/* ── Ghi chú ────────────────────────────────────────────── */}
              <div className="space-y-1.5 col-span-2">
                <label className="block text-xs font-semibold text-slate-600">Ghi chú</label>
                <Textarea
                  rows={2}
                  className="text-xs resize-none"
                  placeholder="Ghi chú thêm cho bác sĩ hoặc lễ tân..."
                  value={form.ghiChu}
                  onChange={(e) => set('ghiChu', e.target.value)}
                />
              </div>
            </div>
          </div>
        </ScrollArea>

        <DialogFooter className="px-5 py-3 border-t border-slate-100 bg-slate-50">
          <Button variant="outline" size="sm" className="h-8 text-xs" onClick={() => onOpenChange(false)}>
            Hủy
          </Button>
          <Button size="sm" className="h-8 text-xs gap-1.5" onClick={handleSubmit} disabled={isSaving}>
            {isSaving
              ? <><Loader2 className="w-3.5 h-3.5 animate-spin" />Đang lưu...</>
              : isEdit ? 'Cập nhật lịch hẹn' : 'Đặt lịch hẹn'
            }
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
