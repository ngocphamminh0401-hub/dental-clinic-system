'use client'

import { useEffect, useMemo, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useQuery } from '@tanstack/react-query'
import { User, Stethoscope, Calendar, FileText, AlertCircle, Save, Printer } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { useToast } from '@/components/ui/use-toast'
import { cn } from '@/lib/utils'
import { DentalChart } from './DentalChart'
import { TreatmentDetailTable } from './TreatmentDetailTable'
import { PrescriptionTable } from './PrescriptionTable'
import { XrayGallery } from './XrayGallery'
import { patientsApi, treatmentsApi, appointmentsApi } from '@/lib/api'
import type {
  DentalChartTooth,
  TreatmentDetailItem,
  TreatmentRecordPayload,
  PrescriptionItem,
  UploadResult,
} from '@/types/treatment'

// ─── Schema ───────────────────────────────────────────────────────────────────

const formSchema = z.object({
  maBN: z.string().min(1, 'Nhập mã bệnh nhân'),
  maNV: z.string().min(1, 'Chọn bác sĩ'),
  ngayKham: z.string().min(1, 'Chọn ngày khám'),
  trieuChung: z.string().optional(),
  chuanDoan: z.string().min(1, 'Nhập chẩn đoán'),
  keHoachDieuTri: z.string().optional(),
  luuY: z.string().optional(),
  ngayTaiKham: z.string().optional(),
})

type FormValues = z.infer<typeof formSchema>

const DEFAULT_TEETH: DentalChartTooth[] = [
  '18','17','16','15','14','13','12','11',
  '21','22','23','24','25','26','27','28',
  '38','37','36','35','34','33','32','31',
  '41','42','43','44','45','46','47','48',
].map((code) => ({
  viTriRang: code,
  tinhTrang: 'BinhThuong' as const,
  moTaChiTiet: null,
  ghiChu: null,
}))

// ─── SectionCard ──────────────────────────────────────────────────────────────

function SectionCard({ title, icon: Icon, children, className }: {
  title: string
  icon: React.ComponentType<{ className?: string }>
  children: React.ReactNode
  className?: string
}) {
  return (
    <div className={cn('rounded-xl border border-slate-200 bg-white overflow-hidden', className)}>
      <div className="flex items-center gap-2 px-4 py-3 border-b border-slate-100 bg-slate-50">
        <Icon className="w-3.5 h-3.5 text-blue-500" />
        <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wide">{title}</h3>
      </div>
      <div className="p-4">{children}</div>
    </div>
  )
}

// ─── FieldLabel ───────────────────────────────────────────────────────────────

function FieldLabel({ children, required }: { children: React.ReactNode; required?: boolean }) {
  return (
    <label className="block text-[11px] font-semibold text-slate-500 uppercase tracking-wide mb-1">
      {children}{required && <span className="text-red-500 ml-0.5">*</span>}
    </label>
  )
}

// ─── TreatmentRecordView ──────────────────────────────────────────────────────

export function TreatmentRecordView({ tab: _tab }: { tab?: unknown } = {}) {
  const { toast } = useToast()
  const [teeth, setTeeth] = useState<DentalChartTooth[]>(DEFAULT_TEETH)
  const [treatmentItems, setTreatmentItems] = useState<TreatmentDetailItem[]>([])
  const [prescriptionItems, setPrescriptionItems] = useState<PrescriptionItem[]>([])
  const [images, setImages] = useState<UploadResult[]>([])
  const [isSaving, setIsSaving] = useState(false)

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: { ngayKham: new Date().toISOString().slice(0, 10) },
  })

  const maBN = form.watch('maBN')
  const maNVSelected = form.watch('maNV')

  // ── Patient lookup ────────────────────────────────────────────────────────
  const { data: patientInfo } = useQuery({
    queryKey: ['patients', 'detail', maBN],
    queryFn: () => patientsApi.findOne(maBN),
    enabled: maBN?.length >= 3,
    retry: false,
  })

  // ── Dental chart ──────────────────────────────────────────────────────────
  const { data: dentalChart } = useQuery({
    queryKey: ['patients', 'dental-chart', maBN],
    queryFn: () => patientsApi.getDentalChart(maBN),
    enabled: !!maBN && !!patientInfo,
  })

  useEffect(() => { if (dentalChart) setTeeth(dentalChart) }, [dentalChart])

  // ── Doctors list ──────────────────────────────────────────────────────────
  const { data: doctors = [] } = useQuery({
    queryKey: ['appointments', 'doctors'],
    queryFn: () => appointmentsApi.listDoctors(),
  })

  const selectedDoctor = doctors.find((d) => d.maNV === maNVSelected)

  // ── Handlers ──────────────────────────────────────────────────────────────
  const handleUpdateTooth = (tooth: DentalChartTooth) => {
    setTeeth((prev) => prev.map((t) => (t.viTriRang === tooth.viTriRang ? tooth : t)))
  }

  const onSubmit = form.handleSubmit(async (values) => {
    const hoSoRangUpdates = teeth
      .filter((t) => t.tinhTrang !== 'BinhThuong' || t.moTaChiTiet || t.ghiChu)
      .map((t) => ({
        viTriRang: t.viTriRang,
        tinhTrang: t.tinhTrang,
        moTaChiTiet: t.moTaChiTiet ?? undefined,
        ghiChu: t.ghiChu ?? undefined,
      }))

    const payload: TreatmentRecordPayload = {
      phieuKham: {
        maBN: values.maBN,
        maNV: values.maNV,
        ngayKham: `${values.ngayKham}T09:00:00.000Z`,
        trieuChung: values.trieuChung,
        chuanDoan: values.chuanDoan,
        keHoachDieuTri: values.keHoachDieuTri,
        luuY: values.luuY,
        ngayTaiKham: values.ngayTaiKham || undefined,
      },
      chiTietDieuTri: treatmentItems,
      hoSoRangUpdates,
      donThuoc: prescriptionItems.length ? { chiTiet: prescriptionItems } : undefined,
    }

    setIsSaving(true)
    try {
      await treatmentsApi.createRecord(payload)
      toast({ title: 'Lưu hồ sơ thành công', description: 'Hồ sơ điều trị đã được lưu vào hệ thống' })
    } catch (error) {
      toast({ title: 'Lỗi', description: error instanceof Error ? error.message : 'Không thể lưu hồ sơ' })
    } finally {
      setIsSaving(false)
    }
  })

  const printContent = useMemo(() => (
    <div className="print-area hidden print:block">
      <div className="text-center mb-4">
        <h2 className="text-base font-bold">ĐƠN THUỐC</h2>
        <p className="text-xs">Phòng khám Nha khoa</p>
      </div>
      <div className="text-xs space-y-1 mb-4">
        <div>Bệnh nhân: <strong>{patientInfo?.hoTen ?? maBN}</strong></div>
        <div>Bác sĩ: <strong>{selectedDoctor?.hoTen ?? maNVSelected}</strong></div>
        <div>Ngày kê đơn: <strong>{new Date().toLocaleDateString('vi-VN')}</strong></div>
      </div>
      <table className="w-full text-xs border-collapse border">
        <thead>
          <tr className="bg-slate-100">
            <th className="border px-2 py-1 text-left">STT</th>
            <th className="border px-2 py-1 text-left">Tên thuốc</th>
            <th className="border px-2 py-1 text-center">Số lượng</th>
            <th className="border px-2 py-1 text-center">Đơn vị</th>
            <th className="border px-2 py-1 text-left">Cách dùng</th>
          </tr>
        </thead>
        <tbody>
          {prescriptionItems.map((item, idx) => (
            <tr key={idx}>
              <td className="border px-2 py-1 text-center">{idx + 1}</td>
              <td className="border px-2 py-1">{item.maThuoc}</td>
              <td className="border px-2 py-1 text-center">{item.soLuong}</td>
              <td className="border px-2 py-1 text-center">{item.donViTinh}</td>
              <td className="border px-2 py-1">{item.cachDung ?? ''}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="mt-6 text-right text-xs">Ngày in: {new Date().toLocaleDateString('vi-VN')}</div>
    </div>
  ), [prescriptionItems, patientInfo, selectedDoctor, maBN, maNVSelected])

  // ── Render ────────────────────────────────────────────────────────────────
  return (
    <div className="h-full overflow-hidden bg-slate-100">
      <div className="h-full overflow-auto">
        <div className="max-w-7xl mx-auto p-4 space-y-4">

          {/* Page header */}
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-sm font-bold text-slate-800 flex items-center gap-2">
                <FileText className="w-4 h-4 text-blue-500" />
                Hồ sơ điều trị
              </h1>
              <p className="text-xs text-slate-500 mt-0.5">Cập nhật chẩn đoán, sơ đồ răng và toa thuốc</p>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" className="h-8 text-xs gap-1.5" onClick={() => window.print()}>
                <Printer className="w-3.5 h-3.5" />
                In đơn thuốc
              </Button>
              <Button size="sm" className="h-8 text-xs gap-1.5" onClick={onSubmit} disabled={isSaving}>
                <Save className="w-3.5 h-3.5" />
                {isSaving ? 'Đang lưu...' : 'Lưu hồ sơ'}
              </Button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            <div className="space-y-4 lg:col-span-2">

              {/* ── Thông tin ca khám ──────────────────────────────────────── */}
              <SectionCard title="Thông tin ca khám" icon={Stethoscope}>
                <div className="space-y-4">

                  {/* Row 1: BN + Bác sĩ */}
                  <div className="grid grid-cols-2 gap-4">

                    {/* Bệnh nhân */}
                    <div className="space-y-1">
                      <FieldLabel required>Mã bệnh nhân</FieldLabel>
                      <Input
                        {...form.register('maBN')}
                        placeholder="BN001, BN002..."
                        className={cn('h-8 text-xs', form.formState.errors.maBN && 'border-red-400')}
                      />
                      {form.formState.errors.maBN && (
                        <p className="text-[11px] text-red-500">{form.formState.errors.maBN.message}</p>
                      )}
                      {/* Tên bệnh nhân lookup */}
                      {patientInfo ? (
                        <div className="flex items-center gap-1.5 px-2 py-1.5 rounded-lg bg-blue-50 border border-blue-200">
                          <User className="w-3 h-3 text-blue-500 shrink-0" />
                          <div className="min-w-0">
                            <p className="text-xs font-semibold text-blue-700 truncate">{patientInfo.hoTen}</p>
                            <p className="text-[10px] text-blue-500">
                              {patientInfo.gioiTinh === 'Nam' ? 'Nam' : patientInfo.gioiTinh === 'Nu' ? 'Nữ' : 'Khác'}
                              {patientInfo.ngaySinh && ` · ${new Date(patientInfo.ngaySinh).getFullYear()}`}
                              {patientInfo.soDienThoai && ` · ${patientInfo.soDienThoai}`}
                            </p>
                          </div>
                        </div>
                      ) : maBN?.length >= 3 ? (
                        <div className="flex items-center gap-1 px-2 py-1 rounded bg-red-50 border border-red-200">
                          <AlertCircle className="w-3 h-3 text-red-400" />
                          <p className="text-[11px] text-red-500">Không tìm thấy bệnh nhân</p>
                        </div>
                      ) : null}
                    </div>

                    {/* Bác sĩ */}
                    <div className="space-y-1">
                      <FieldLabel required>Bác sĩ phụ trách</FieldLabel>
                      <Select value={maNVSelected} onValueChange={(v) => form.setValue('maNV', v, { shouldValidate: true })}>
                        <SelectTrigger className={cn('h-8 text-xs', form.formState.errors.maNV && 'border-red-400')}>
                          <SelectValue placeholder="Chọn bác sĩ..." />
                        </SelectTrigger>
                        <SelectContent>
                          {doctors.map((doc) => (
                            <SelectItem key={doc.maNV} value={doc.maNV} className="text-xs">
                              {doc.hoTen}
                              <span className="text-slate-400 ml-1">({doc.chucVu})</span>
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      {form.formState.errors.maNV && (
                        <p className="text-[11px] text-red-500">{form.formState.errors.maNV.message}</p>
                      )}
                      {/* Tên bác sĩ info */}
                      {selectedDoctor && (
                        <div className="flex items-center gap-1.5 px-2 py-1.5 rounded-lg bg-green-50 border border-green-200">
                          <Stethoscope className="w-3 h-3 text-green-500 shrink-0" />
                          <p className="text-xs font-semibold text-green-700">{selectedDoctor.hoTen}</p>
                          <span className="text-[10px] text-green-500 ml-1">{selectedDoctor.chucVu}</span>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Row 2: Ngày khám + Ngày tái khám */}
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <FieldLabel required>Ngày khám</FieldLabel>
                      <Input type="date" {...form.register('ngayKham')} className="h-8 text-xs" />
                    </div>
                    <div className="space-y-1">
                      <FieldLabel>Ngày tái khám</FieldLabel>
                      <div className="relative">
                        <Calendar className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400 pointer-events-none" />
                        <Input type="date" {...form.register('ngayTaiKham')} className="pl-8 h-8 text-xs" />
                      </div>
                    </div>
                  </div>

                  {/* Row 3: Triệu chứng */}
                  <div className="space-y-1">
                    <FieldLabel>Triệu chứng / Lý do khám</FieldLabel>
                    <Textarea
                      rows={2}
                      {...form.register('trieuChung')}
                      className="text-xs resize-none"
                      placeholder="Mô tả triệu chứng bệnh nhân đến khám..."
                    />
                  </div>

                  {/* Row 4: Chẩn đoán */}
                  <div className="space-y-1">
                    <FieldLabel required>Chẩn đoán</FieldLabel>
                    <Textarea
                      rows={2}
                      {...form.register('chuanDoan')}
                      className={cn('text-xs resize-none', form.formState.errors.chuanDoan && 'border-red-400')}
                      placeholder="Kết quả chẩn đoán của bác sĩ..."
                    />
                    {form.formState.errors.chuanDoan && (
                      <p className="text-[11px] text-red-500">{form.formState.errors.chuanDoan.message}</p>
                    )}
                  </div>

                  {/* Row 5: Kế hoạch điều trị */}
                  <div className="space-y-1">
                    <FieldLabel>Kế hoạch điều trị</FieldLabel>
                    <Textarea
                      rows={2}
                      {...form.register('keHoachDieuTri')}
                      className="text-xs resize-none"
                      placeholder="Phác đồ điều trị dự kiến..."
                    />
                  </div>

                  {/* Row 6: Lưu ý */}
                  <div className="space-y-1">
                    <FieldLabel>Lưu ý đặc biệt</FieldLabel>
                    <Textarea
                      rows={2}
                      {...form.register('luuY')}
                      className="text-xs resize-none"
                      placeholder="Dị ứng thuốc, chống chỉ định, lưu ý khi điều trị..."
                    />
                  </div>
                </div>
              </SectionCard>

              {/* ── Sơ đồ răng ─────────────────────────────────────────────── */}
              <DentalChart teeth={teeth} onUpdate={handleUpdateTooth} />

              {/* ── Chi tiết điều trị ──────────────────────────────────────── */}
              <TreatmentDetailTable items={treatmentItems} onChange={setTreatmentItems} />
            </div>

            {/* RIGHT COLUMN */}
            <div className="space-y-4">
              <PrescriptionTable items={prescriptionItems} onChange={setPrescriptionItems} />
              <XrayGallery images={images} onChange={setImages} />
            </div>
          </div>
        </div>
      </div>

      {/* Print template */}
      {printContent}
    </div>
  )
}
