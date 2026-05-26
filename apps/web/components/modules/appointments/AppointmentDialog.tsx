'use client'

import { useEffect, useMemo, useState } from 'react'
import { z } from 'zod'
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { ScrollArea } from '@/components/ui/scroll-area'
import { cn } from '@/lib/utils'
import { usePatientSearch } from '@/hooks/use-patients'
import type { AppointmentFormValues, AppointmentItem, DoctorItem, TrangThaiLichHen } from '@/types/appointment'

const formSchema = z.object({
  maBN: z.string().min(1, 'Chon benh nhan'),
  maNV: z.string().min(1, 'Chon bac si'),
  ngay: z.string().min(1, 'Chon ngay'),
  gio: z.string().min(1, 'Chon gio'),
  thoiGianDuKien: z.number().min(5, 'Toi thieu 5 phut'),
  trangThai: z.enum(['CHO_KHAM', 'DANG_KHAM', 'HOAN_TAT', 'VANG_MAT']),
})

const STATUS_OPTIONS: { value: TrangThaiLichHen; label: string }[] = [
  { value: 'CHO_KHAM', label: 'Cho kham' },
  { value: 'DANG_KHAM', label: 'Dang kham' },
  { value: 'HOAN_TAT', label: 'Hoan tat' },
  { value: 'VANG_MAT', label: 'Vang mat' },
]

export function AppointmentDialog({
  open,
  onOpenChange,
  doctors,
  initial,
  prefillStart,
  onSubmit,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  doctors: DoctorItem[]
  initial: AppointmentItem | null
  prefillStart?: Date | null
  onSubmit: (values: AppointmentFormValues) => Promise<void>
}) {
  const [patientQuery, setPatientQuery] = useState('')
  const [patientName, setPatientName] = useState('')
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [isSaving, setIsSaving] = useState(false)

  const { data: patients = [], isLoading: isSearching } = usePatientSearch(patientQuery)

  const [form, setForm] = useState({
    maBN: '',
    maNV: '',
    ngay: '',
    gio: '',
    loaiDichVu: '',
    trieuChung: '',
    ghiChu: '',
    thoiGianDuKien: 30,
    trangThai: 'CHO_KHAM' as TrangThaiLichHen,
  })

  useEffect(() => {
    if (!initial) {
      setForm((prev) => ({
        ...prev,
        maBN: '',
        maNV: '',
        loaiDichVu: '',
        trieuChung: '',
        ghiChu: '',
        ngay: prefillStart ? prefillStart.toISOString().slice(0, 10) : prev.ngay,
        gio: prefillStart ? prefillStart.toISOString().slice(11, 16) : prev.gio,
      }))
      setPatientQuery('')
      setPatientName('')
      return
    }

    const start = new Date(initial.ngayGio)
    setForm({
      maBN: initial.maBN,
      maNV: initial.maNV,
      ngay: start.toISOString().slice(0, 10),
      gio: start.toISOString().slice(11, 16),
      loaiDichVu: initial.loaiDichVu ?? '',
      trieuChung: initial.trieuChung ?? '',
      ghiChu: initial.ghiChu ?? '',
      thoiGianDuKien: initial.thoiGianDuKien,
      trangThai: initial.trangThai,
    })
    setPatientName(initial.benhNhan?.hoTen ?? '')
    setPatientQuery('')
  }, [initial, open, prefillStart])

  const patientOptions = useMemo(() => {
    if (!patientQuery.trim()) return patients
    return patients
  }, [patients, patientQuery])

  const handleSubmit = async () => {
    setErrors({})

    const parse = formSchema.safeParse({
      maBN: form.maBN,
      maNV: form.maNV,
      ngay: form.ngay,
      gio: form.gio,
      thoiGianDuKien: form.thoiGianDuKien,
      trangThai: form.trangThai,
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
      setErrors({ ngay: 'Ngay gio khong hop le' })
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

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>{initial ? 'Cap nhat lich hen' : 'Dat lich hen moi'}</DialogTitle>
        </DialogHeader>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="space-y-2">
            <label className="text-xs font-medium">Benh nhan</label>
            <div className="relative">
              <Input
                value={patientName}
                onChange={(e) => {
                  setPatientName(e.target.value)
                  setPatientQuery(e.target.value)
                }}
                placeholder="Tim benh nhan..."
              />
              {patientQuery && (
                <div className="absolute z-20 mt-1 w-full rounded-md border bg-white shadow">
                  <ScrollArea className="max-h-44">
                    {isSearching && (
                      <div className="px-3 py-2 text-xs text-slate-400">Dang tim...</div>
                    )}
                    {!isSearching && patientOptions.length === 0 && (
                      <div className="px-3 py-2 text-xs text-slate-400">Khong tim thay</div>
                    )}
                    {patientOptions.map((p) => (
                      <button
                        type="button"
                        key={p.maBN}
                        onClick={() => {
                          setForm((prev) => ({ ...prev, maBN: p.maBN }))
                          setPatientName(p.hoTen)
                          setPatientQuery('')
                        }}
                        className={cn(
                          'w-full px-3 py-2 text-left text-xs hover:bg-slate-50',
                          form.maBN === p.maBN && 'bg-slate-100',
                        )}
                      >
                        <div className="font-medium text-slate-700">{p.hoTen}</div>
                        <div className="text-[11px] text-slate-400">{p.maBN} · {p.soDienThoai ?? 'Khong co SDT'}</div>
                      </button>
                    ))}
                  </ScrollArea>
                </div>
              )}
            </div>
            {errors.maBN && <p className="text-[11px] text-red-500">{errors.maBN}</p>}
          </div>

          <div className="space-y-2">
            <label className="text-xs font-medium">Bac si</label>
            <Select value={form.maNV} onValueChange={(value) => setForm((prev) => ({ ...prev, maNV: value }))}>
              <SelectTrigger>
                <SelectValue placeholder="Chon bac si" />
              </SelectTrigger>
              <SelectContent>
                {doctors.map((doc) => (
                  <SelectItem key={doc.maNV} value={doc.maNV}>
                    {doc.hoTen} ({doc.chucVu})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.maNV && <p className="text-[11px] text-red-500">{errors.maNV}</p>}
          </div>

          <div className="space-y-2">
            <label className="text-xs font-medium">Ngay</label>
            <Input
              type="date"
              value={form.ngay}
              onChange={(e) => setForm((prev) => ({ ...prev, ngay: e.target.value }))}
            />
            {errors.ngay && <p className="text-[11px] text-red-500">{errors.ngay}</p>}
          </div>

          <div className="space-y-2">
            <label className="text-xs font-medium">Gio</label>
            <Input
              type="time"
              value={form.gio}
              onChange={(e) => setForm((prev) => ({ ...prev, gio: e.target.value }))}
            />
            {errors.gio && <p className="text-[11px] text-red-500">{errors.gio}</p>}
          </div>

          <div className="space-y-2">
            <label className="text-xs font-medium">Thoi gian du kien (phut)</label>
            <Input
              type="number"
              min={5}
              value={form.thoiGianDuKien}
              onChange={(e) => setForm((prev) => ({ ...prev, thoiGianDuKien: Number(e.target.value) }))}
            />
            {errors.thoiGianDuKien && <p className="text-[11px] text-red-500">{errors.thoiGianDuKien}</p>}
          </div>

          <div className="space-y-2">
            <label className="text-xs font-medium">Trang thai</label>
            <Select
              value={form.trangThai}
              onValueChange={(value) => setForm((prev) => ({ ...prev, trangThai: value as TrangThaiLichHen }))}
            >
              <SelectTrigger>
                <SelectValue placeholder="Trang thai" />
              </SelectTrigger>
              <SelectContent>
                {STATUS_OPTIONS.map((opt) => (
                  <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2 md:col-span-2">
            <label className="text-xs font-medium">Loai dich vu</label>
            <Input
              value={form.loaiDichVu}
              onChange={(e) => setForm((prev) => ({ ...prev, loaiDichVu: e.target.value }))}
              placeholder="Tay trang, tram rang..."
            />
          </div>

          <div className="space-y-2 md:col-span-2">
            <label className="text-xs font-medium">Trieu chung</label>
            <Textarea
              rows={2}
              value={form.trieuChung}
              onChange={(e) => setForm((prev) => ({ ...prev, trieuChung: e.target.value }))}
            />
          </div>

          <div className="space-y-2 md:col-span-2">
            <label className="text-xs font-medium">Ghi chu</label>
            <Textarea
              rows={2}
              value={form.ghiChu}
              onChange={(e) => setForm((prev) => ({ ...prev, ghiChu: e.target.value }))}
            />
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Dong</Button>
          <Button onClick={handleSubmit} disabled={isSaving}>
            {isSaving ? 'Dang luu...' : 'Luu lich hen'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
