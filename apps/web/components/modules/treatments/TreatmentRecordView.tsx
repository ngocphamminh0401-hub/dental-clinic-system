'use client'

import { useEffect, useMemo, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useQuery } from '@tanstack/react-query'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { useToast } from '@/components/ui/use-toast'
import { DentalChart } from './DentalChart'
import { TreatmentDetailTable } from './TreatmentDetailTable'
import { PrescriptionTable } from './PrescriptionTable'
import { XrayGallery } from './XrayGallery'
import { patientsApi, treatmentsApi } from '@/lib/api'
import type {
  DentalChartTooth,
  TreatmentDetailItem,
  TreatmentRecordPayload,
  PrescriptionItem,
  UploadResult,
} from '@/types/treatment'

const formSchema = z.object({
  maBN: z.string().min(1, 'Nhap ma benh nhan'),
  maNV: z.string().min(1, 'Nhap ma bac si'),
  ngayKham: z.string().min(1, 'Chon ngay kham'),
  trieuChung: z.string().optional(),
  chuanDoan: z.string().min(1, 'Nhap chan doan'),
  keHoachDieuTri: z.string().optional(),
  luuY: z.string().optional(),
  ngayTaiKham: z.string().optional(),
})

type FormValues = z.infer<typeof formSchema>

const DEFAULT_TEETH: DentalChartTooth[] = [
  '18', '17', '16', '15', '14', '13', '12', '11',
  '21', '22', '23', '24', '25', '26', '27', '28',
  '38', '37', '36', '35', '34', '33', '32', '31',
  '41', '42', '43', '44', '45', '46', '47', '48',
].map((code) => ({
  viTriRang: code,
  tinhTrang: 'BinhThuong' as const,
  moTaChiTiet: null,
  ghiChu: null,
}))

export function TreatmentRecordView({ tab: _tab }: { tab?: unknown } = {}) {
  const { toast } = useToast()
  const [teeth, setTeeth] = useState<DentalChartTooth[]>(DEFAULT_TEETH)
  const [treatmentItems, setTreatmentItems] = useState<TreatmentDetailItem[]>([])
  const [prescriptionItems, setPrescriptionItems] = useState<PrescriptionItem[]>([])
  const [images, setImages] = useState<UploadResult[]>([])

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      ngayKham: new Date().toISOString().slice(0, 10),
    },
  })

  const maBN = form.watch('maBN')

  const { data: dentalChart } = useQuery({
    queryKey: ['patients', 'dental-chart', maBN],
    queryFn: () => (maBN ? patientsApi.getDentalChart(maBN) : Promise.resolve(DEFAULT_TEETH)),
    enabled: !!maBN,
  })

  useEffect(() => {
    if (dentalChart) setTeeth(dentalChart)
  }, [dentalChart])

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
      donThuoc: prescriptionItems.length
        ? { chiTiet: prescriptionItems }
        : undefined,
    }

    try {
      await treatmentsApi.createRecord(payload)
      toast({ title: 'Luu ho so', description: 'Da luu ho so dieu tri' })
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Khong the luu ho so'
      toast({ title: 'Loi', description: message })
    }
  })

  const printContent = useMemo(() => (
    <div className="print-area">
      <div className="text-center">
        <h2 className="text-base font-semibold">Don thuoc</h2>
        <p className="text-xs">Phong kham nha khoa Thien Nhan</p>
      </div>
      <div className="mt-3 text-xs">
        <div>Ma benh nhan: {form.getValues('maBN')}</div>
        <div>Bac si: {form.getValues('maNV')}</div>
      </div>
      <table className="mt-3 w-full text-xs border">
        <thead>
          <tr>
            <th className="border px-2 py-1">Thuoc</th>
            <th className="border px-2 py-1">So luong</th>
            <th className="border px-2 py-1">Don vi</th>
          </tr>
        </thead>
        <tbody>
          {prescriptionItems.map((item, idx) => (
            <tr key={idx}>
              <td className="border px-2 py-1">{item.maThuoc}</td>
              <td className="border px-2 py-1">{item.soLuong}</td>
              <td className="border px-2 py-1">{item.donViTinh}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="mt-4 text-right text-xs">Ngay in: {new Date().toLocaleDateString('vi-VN')}</div>
    </div>
  ), [prescriptionItems, form])

  return (
    <div className="h-full overflow-hidden bg-slate-100">
      <div className="h-full overflow-auto no-print">
        <div className="max-w-7xl mx-auto p-4 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-base font-semibold text-slate-800">Ho so dieu tri</h1>
              <p className="text-xs text-slate-500">Cap nhat chan doan, so do rang va toa thuoc</p>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" onClick={() => window.print()}>In don thuoc</Button>
              <Button onClick={onSubmit}>Luu ho so</Button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            <div className="space-y-4 lg:col-span-2">
              <div className="rounded-lg border bg-white p-4">
                <h3 className="text-sm font-semibold text-slate-700">Thong tin ca kham</h3>
                <div className="mt-3 grid grid-cols-2 gap-3 text-xs">
                  <div>
                    <label className="text-xs font-medium">Ma benh nhan</label>
                    <Input {...form.register('maBN')} placeholder="BN001" />
                    {form.formState.errors.maBN && (
                      <p className="text-[11px] text-red-500">{form.formState.errors.maBN.message}</p>
                    )}
                  </div>
                  <div>
                    <label className="text-xs font-medium">Ma bac si</label>
                    <Input {...form.register('maNV')} placeholder="BS001" />
                    {form.formState.errors.maNV && (
                      <p className="text-[11px] text-red-500">{form.formState.errors.maNV.message}</p>
                    )}
                  </div>
                  <div>
                    <label className="text-xs font-medium">Ngay kham</label>
                    <Input type="date" {...form.register('ngayKham')} />
                  </div>
                  <div>
                    <label className="text-xs font-medium">Ngay tai kham</label>
                    <Input type="date" {...form.register('ngayTaiKham')} />
                  </div>
                  <div className="col-span-2">
                    <label className="text-xs font-medium">Trieu chung</label>
                    <Textarea rows={2} {...form.register('trieuChung')} />
                  </div>
                  <div className="col-span-2">
                    <label className="text-xs font-medium">Chan doan</label>
                    <Textarea rows={2} {...form.register('chuanDoan')} />
                    {form.formState.errors.chuanDoan && (
                      <p className="text-[11px] text-red-500">{form.formState.errors.chuanDoan.message}</p>
                    )}
                  </div>
                  <div className="col-span-2">
                    <label className="text-xs font-medium">Ke hoach dieu tri</label>
                    <Textarea rows={2} {...form.register('keHoachDieuTri')} />
                  </div>
                  <div className="col-span-2">
                    <label className="text-xs font-medium">Luu y</label>
                    <Textarea rows={2} {...form.register('luuY')} />
                  </div>
                </div>
              </div>

              <DentalChart teeth={teeth} onUpdate={handleUpdateTooth} />

              <TreatmentDetailTable items={treatmentItems} onChange={setTreatmentItems} />
            </div>

            <div className="space-y-4">
              <PrescriptionTable items={prescriptionItems} onChange={setPrescriptionItems} />
              <XrayGallery images={images} onChange={setImages} />
            </div>
          </div>
        </div>
      </div>
      {printContent}
    </div>
  )
}
