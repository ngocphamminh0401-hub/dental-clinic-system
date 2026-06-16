'use client'

import { useEffect, useState, useCallback, useMemo } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import {
  X, Plus, Pencil, Trash2, Save, Printer, RefreshCw,
  CreditCard, Calendar, FileText, FlaskConical, Microscope, History,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { cn } from '@/lib/utils'
import { appointmentsApi, treatmentsApi } from '@/lib/api'
import { useToast } from '@/components/ui/use-toast'
import { useAuthStore } from '@/store/auth.store'
import { usePatientSearch, usePatientDetail } from '@/hooks/use-patients'
import { CreateLabOrderDialog } from '@/components/modules/labs/LabOrderListView'
import type { WorkspaceTab } from '@/types'
import type { AppointmentFormValues, TrangThaiLichHen } from '@/types/appointment'
import type { PatientListItem, PhieuKham } from '@/types/patient'
import type { TreatmentRecordPayload } from '@/types/treatment'

// ─── Helpers ──────────────────────────────────────────────────────────────────

function calcAge(ngaySinh: string | null): number | string {
  if (!ngaySinh) return ''
  const today = new Date()
  const dob = new Date(ngaySinh)
  const age = today.getFullYear() - dob.getFullYear()
  const m = today.getMonth() - dob.getMonth()
  return m < 0 || (m === 0 && today.getDate() < dob.getDate()) ? age - 1 : age
}

function fmtDate(iso: string): string {
  const d = new Date(iso)
  return `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}/${d.getFullYear()}`
}

function PatientSuggestions({ results, onSelect }: { results: PatientListItem[]; onSelect: (p: PatientListItem) => void }) {
  if (results.length === 0) {
    return (
      <div className="absolute left-20 right-0 top-full mt-0.5 z-20 rounded border border-slate-200 bg-white shadow-lg px-2 py-1.5 text-[11px] text-slate-400">
        Không tìm thấy bệnh nhân
      </div>
    )
  }
  return (
    <div className="absolute left-20 right-0 top-full mt-0.5 z-20 rounded border border-slate-200 bg-white shadow-lg max-h-40 overflow-auto">
      {results.map(p => (
        <button
          key={p.maBN}
          type="button"
          onMouseDown={e => e.preventDefault()}
          onClick={() => onSelect(p)}
          className="w-full px-2 py-1 text-left text-[11px] hover:bg-blue-50 border-b border-slate-50 last:border-0"
        >
          <span className="font-semibold text-slate-700">{p.hoTen}</span>
          <span className="text-slate-400 ml-1.5 font-mono">{p.maBN} · {p.soDienThoai ?? '—'}</span>
        </button>
      ))}
    </div>
  )
}

const MOCK_DOCTORS = ['Nguyễn Văn Linh', 'Đặng Văn Hai', 'Trần Thị Mai']
const MOCK_ASSISTANTS = ['Lê Thị Hoa', 'Phạm Văn Cường']

// ─── Prescription mock data ───────────────────────────────────────────────────

const MOCK_MEDICINES = [
  { name: 'Novogyl', unit: 'Viên' }, { name: 'Alphachoay', unit: 'Viên' },
  { name: 'Paracetamol 500mg', unit: 'Viên' }, { name: 'Augmentin 625mg', unit: 'Viên nén' },
  { name: 'Efferalgan 500mg', unit: 'Viên' }, { name: 'Vitamin C 100mg', unit: 'Viên' },
  { name: 'Metrogyl denta gel', unit: 'Tuýp' }, { name: 'nước súc miệng chlorhexidine', unit: 'Lọ' },
]

const MOCK_TEMPLATES = [
  {
    id: 1, name: 'NHỔ RĂNG',
    items: [
      { name: 'Augmentin 625mg', qty: 14, usage: 'Ngày uống 2 lần, mỗi lần 1 viên' },
      { name: 'Efferalgan 500mg', qty: 4, usage: 'Uống ngày 1-2 viên khi đau' },
      { name: 'nước súc miệng chlorhexidine', qty: 2, usage: 'Ngày súc miệng 2-3 lần sau ăn' },
    ],
  },
  { id: 2, name: 'chữa răng', items: [] },
  { id: 3, name: 'Chữa tủy', items: [] },
  { id: 4, name: 'Lắp răng', items: [] },
]

// ─── Types ────────────────────────────────────────────────────────────────────

type TreatmentRow = {
  id: number; maThuThuat: string; chanDoanChiTiet: string; rang: string
  tenThuThuat: string; noiDung: string; bacSi: string
  soLuong: number; donGia: number; thanhTien: number
  pct: number; giamGia: number; lyDoGiam: string; phaiTT: number
}

type Visit = { id: number; ngayKham: string; rows: TreatmentRow[] }

type PrescriptionItem = { name: string; qty: number; usage: string }

const APPT_STATUS_OPTIONS: { value: TrangThaiLichHen; label: string }[] = [
  { value: 'CHO_KHAM', label: 'Chờ khám' },
  { value: 'DANG_KHAM', label: 'Đang khám' },
  { value: 'HOAN_TAT', label: 'Hoàn tất' },
  { value: 'VANG_MAT', label: 'Vắng mặt' },
]

// ─── Tooth layout ─────────────────────────────────────────────────────────────

const TEETH_ADULT_UPPER = ['18','17','16','15','14','13','12','11','21','22','23','24','25','26','27','28']
const TEETH_ADULT_LOWER = ['48','47','46','45','44','43','42','41','31','32','33','34','35','36','37','38']
const TEETH_CHILD_UPPER = ['55','54','53','52','51','61','62','63','64','65']
const TEETH_CHILD_LOWER = ['85','84','83','82','81','71','72','73','74','75']

// ─── Main Component ───────────────────────────────────────────────────────────

export function TreatmentRecordViewNKP({ tab }: { tab: WorkspaceTab }) {
  const params = (tab.params ?? {}) as {
    maBN?: string; hoTen?: string; ngaySinh?: string; gioiTinh?: string
    soDienThoai?: string; diaChi?: string
  }

  // ── Patient info + autocomplete search ──────────────────────────────────────
  const [patientInfo, setPatientInfo] = useState({
    maBN: params.maBN ?? '',
    hoTen: params.hoTen ?? '',
    soDienThoai: params.soDienThoai ?? '',
    diaChi: params.diaChi ?? '',
    gioiTinh: params.gioiTinh ?? '',
  })
  const [searchField, setSearchField] = useState<'hoTen' | 'soDienThoai' | null>(null)
  const [searchQuery, setSearchQuery] = useState('')
  const { data: searchResults = [] } = usePatientSearch(searchQuery)

  const selectPatient = (p: PatientListItem) => {
    setPatientInfo({
      maBN: p.maBN, hoTen: p.hoTen, soDienThoai: p.soDienThoai ?? '',
      diaChi: p.diaChi ?? '', gioiTinh: p.gioiTinh,
    })
    setSearchField(null)
    setSearchQuery('')
  }

  const handlePatientFieldChange = (field: 'hoTen' | 'soDienThoai', value: string) => {
    setPatientInfo(p => ({ ...p, [field]: value, maBN: '' }))
    setSearchField(field)
    setSearchQuery(value)
  }

  const openSuggestions = (field: 'hoTen' | 'soDienThoai') => {
    if (patientInfo[field].trim()) {
      setSearchField(field)
      setSearchQuery(patientInfo[field])
    }
  }

  // Auto-fill mã hồ sơ when the typed phone number exactly matches a patient
  useEffect(() => {
    if (searchField !== 'soDienThoai') return
    const phone = patientInfo.soDienThoai.trim()
    if (phone.length < 9) return
    const match = searchResults.find(p => p.soDienThoai === phone)
    if (match) selectPatient(match)
  }, [searchResults, searchField, patientInfo.soDienThoai])

  // ── Visit / treatment state ───────────────────────────────────────────────
  const today = new Date().toISOString().split('T')[0]
  const [visits, setVisits] = useState<Visit[]>([
    { id: 1, ngayKham: today, rows: [] },
  ])
  const [selectedVisitId, setSelectedVisitId] = useState(1)
  const [ngayKham, setNgayKham] = useState(today)
  const [lyDoKham, setLyDoKham] = useState('')

  const selectedVisit = visits.find(v => v.id === selectedVisitId)
  const rows = selectedVisit?.rows ?? []

  const addVisit = () => {
    const id = Math.max(...visits.map(v => v.id)) + 1
    const nv: Visit = { id, ngayKham: ngayKham, rows: [] }
    setVisits(prev => [...prev, nv])
    setSelectedVisitId(id)
  }

  // Jump to (or create) the visit matching a past exam record's date
  const selectExamHistory = (pk: PhieuKham) => {
    const dateStr = pk.ngayKham.slice(0, 10)
    const existing = visits.find(v => v.ngayKham === dateStr)
    if (existing) {
      setSelectedVisitId(existing.id)
    } else {
      const id = Math.max(...visits.map(v => v.id)) + 1
      setVisits(prev => [...prev, { id, ngayKham: dateStr, rows: [] }])
      setSelectedVisitId(id)
    }
    setNgayKham(dateStr)
    setShowExamHistory(false)
  }

  const updateRows = useCallback((fn: (r: TreatmentRow[]) => TreatmentRow[]) => {
    setVisits(prev => prev.map(v => v.id === selectedVisitId ? { ...v, rows: fn(v.rows) } : v))
  }, [selectedVisitId])

  const totals = rows.reduce((acc, r) => ({
    total: acc.total + r.thanhTien,
    paid: acc.paid + 0,
    debt: acc.debt + r.phaiTT,
  }), { total: 0, paid: 0, debt: 0 })

  // ── Dialog state ──────────────────────────────────────────────────────────
  const [showProcPicker, setShowProcPicker] = useState(false)
  const [showDentalChart, setShowDentalChart] = useState<{ rowId: number } | null>(null)
  const [showDoctorPicker, setShowDoctorPicker] = useState<{ rowId: number } | null>(null)
  const [showPayment, setShowPayment] = useState(false)
  const [showPrescription, setShowPrescription] = useState(false)
  const [showAppointment, setShowAppointment] = useState(false)
  const [showLabOrder, setShowLabOrder] = useState(false)
  const [showExamHistory, setShowExamHistory] = useState(false)

  const { data: patientDetail } = usePatientDetail(patientInfo.maBN || null)
  const currentMaPK = patientDetail?.phieuKhams.find(
    pk => pk.ngayKham.slice(0, 10) === selectedVisit?.ngayKham
  )?.maPK ?? ''

  // procedure picker state — backed by the real DanhMucThuThuat catalog
  const { data: procedures = [] } = useQuery({
    queryKey: ['treatments', 'procedures'],
    queryFn: () => treatmentsApi.listProcedures(),
  })
  const procedureGroups = useMemo(
    () => Array.from(new Set(procedures.map(p => p.nhom || 'Khác'))),
    [procedures],
  )
  const [selectedGroup, setSelectedGroup] = useState<string | null>(null)
  useEffect(() => {
    if (!selectedGroup && procedureGroups.length > 0) setSelectedGroup(procedureGroups[0])
  }, [procedureGroups, selectedGroup])

  const [selectedProcs, setSelectedProcs] = useState<{ id: string; name: string; price: number; qty: number }[]>([])

  const toggleProc = (p: { id: string; name: string; price: number }) => {
    setSelectedProcs(prev => {
      const existing = prev.find(x => x.id === p.id)
      if (existing) return prev.filter(x => x.id !== p.id)
      return [...prev, { ...p, qty: 1 }]
    })
  }

  const confirmProcedures = () => {
    updateRows(prev => {
      const nextId = prev.length > 0 ? Math.max(...prev.map(r => r.id)) + 1 : 1
      const newRows: TreatmentRow[] = selectedProcs.map((p, i) => ({
        id: nextId + i, maThuThuat: p.id, chanDoanChiTiet: '', rang: '', tenThuThuat: p.name, noiDung: '',
        bacSi: '', soLuong: p.qty, donGia: p.price, thanhTien: p.qty * p.price,
        pct: 0, giamGia: 0, lyDoGiam: '', phaiTT: p.qty * p.price,
      }))
      return [...prev, ...newRows]
    })
    setSelectedProcs([])
    setShowProcPicker(false)
  }

  // dental chart
  const [selectedTeeth, setSelectedTeeth] = useState<string[]>([])
  const confirmTeeth = () => {
    if (!showDentalChart) return
    const tooth = selectedTeeth.join(', ')
    updateRows(prev => prev.map(r => r.id === showDentalChart.rowId ? { ...r, rang: tooth } : r))
    setSelectedTeeth([])
    setShowDentalChart(null)
  }

  // doctor picker
  const [chosenDoctors, setChosenDoctors] = useState<string[]>([])
  const [chosenAssistants, setChosenAssistants] = useState<string[]>([])
  const confirmDoctor = () => {
    if (!showDoctorPicker) return
    const val = [...chosenDoctors, ...chosenAssistants.map(a => `(TT: ${a})`)].join(', ')
    updateRows(prev => prev.map(r => r.id === showDoctorPicker.rowId ? { ...r, bacSi: val } : r))
    setChosenDoctors([])
    setChosenAssistants([])
    setShowDoctorPicker(null)
  }

  // payment state
  const [paymentMethod, setPaymentMethod] = useState<'cash' | 'bank' | 'card'>('cash')

  // prescription state
  const [selectedTemplateId, setSelectedTemplateId] = useState<number | null>(null)
  const [patientPrescription, setPatientPrescription] = useState<PrescriptionItem[]>([])
  const selectedTemplate = MOCK_TEMPLATES.find(t => t.id === selectedTemplateId)

  const applyTemplate = () => {
    if (!selectedTemplate) return
    setPatientPrescription(selectedTemplate.items.map(i => ({ ...i })))
  }

  const addMedicine = (name: string) => {
    setPatientPrescription(prev => {
      if (prev.find(i => i.name === name)) return prev
      return [...prev, { name, qty: 1, usage: '' }]
    })
  }

  const removeMedicine = (name: string) => {
    setPatientPrescription(prev => prev.filter(i => i.name !== name))
  }

  // ── Save treatment record (PhieuKham + ChiTietDieuTri) ─────────────────────
  const { toast } = useToast()
  const currentUser = useAuthStore(s => s.user)
  const queryClient = useQueryClient()

  const saveTreatmentRecord = useMutation({
    mutationFn: (payload: TreatmentRecordPayload) => treatmentsApi.createRecord(payload),
    onSuccess: () => {
      toast({ title: 'Đã lưu phiếu khám' })
      queryClient.invalidateQueries({ queryKey: ['patients', 'detail', patientInfo.maBN] })
    },
    onError: (e: Error) => toast({ title: 'Lỗi', description: e.message }),
  })

  const handleSaveTreatmentRecord = () => {
    if (!patientInfo.maBN) {
      toast({ title: 'Thiếu thông tin', description: 'Vui lòng chọn bệnh nhân' })
      return
    }
    if (!currentUser?.maNV) {
      toast({ title: 'Không thể lưu', description: 'Tài khoản hiện tại chưa liên kết với nhân viên' })
      return
    }
    if (rows.length === 0) {
      toast({ title: 'Chưa có thủ thuật', description: 'Vui lòng thêm thủ thuật điều trị trước khi lưu' })
      return
    }
    const chuanDoan = rows.map(r => r.chanDoanChiTiet).filter(Boolean).join('; ')
    saveTreatmentRecord.mutate({
      phieuKham: {
        maBN: patientInfo.maBN,
        maNV: currentUser.maNV,
        ngayKham: selectedVisit?.ngayKham ?? ngayKham,
        trieuChung: lyDoKham || undefined,
        chuanDoan: chuanDoan || undefined,
      },
      chiTietDieuTri: rows.map(r => ({
        maThuThuat: r.maThuThuat,
        viTriRang: r.rang || undefined,
        soLuong: r.soLuong,
        donGia: r.donGia,
        thanhTien: r.thanhTien,
        ghiChu: r.noiDung || undefined,
      })),
      hoSoRangUpdates: [],
    })
  }

  // ── Appointment state (Lịch hẹn) ───────────────────────────────────────────

  const { data: doctors = [] } = useQuery({
    queryKey: ['appointments', 'doctors'],
    queryFn: () => appointmentsApi.listDoctors(),
  })

  const { data: patientAppointments = [], refetch: refetchAppointments } = useQuery({
    queryKey: ['appointments', 'patient', patientInfo.maBN],
    queryFn: () => appointmentsApi.list({ maBN: patientInfo.maBN }),
    enabled: !!patientInfo.maBN,
  })

  const invalidateAppointments = () =>
    queryClient.invalidateQueries({ queryKey: ['appointments', 'patient', patientInfo.maBN] })

  const createAppointment = useMutation({
    mutationFn: (data: AppointmentFormValues) => appointmentsApi.create(data),
    onSuccess: invalidateAppointments,
  })
  const updateAppointment = useMutation({
    mutationFn: ({ maLH, data }: { maLH: string; data: Partial<AppointmentFormValues> }) => appointmentsApi.update(maLH, data),
    onSuccess: invalidateAppointments,
  })
  const deleteAppointment = useMutation({
    mutationFn: (maLH: string) => appointmentsApi.remove(maLH),
    onSuccess: invalidateAppointments,
  })

  const [apptForm, setApptForm] = useState({
    ngay: today, gio: '08:00', maNV: '', loaiDichVu: '', ghiChu: '',
    thoiGianDuKien: 30, trangThai: 'CHO_KHAM' as TrangThaiLichHen,
  })
  const [selectedApptId, setSelectedApptId] = useState<string | null>(null)

  const resetApptForm = () => {
    setApptForm({
      ngay: today, gio: '08:00', maNV: doctors[0]?.maNV ?? '', loaiDichVu: '', ghiChu: '',
      thoiGianDuKien: 30, trangThai: 'CHO_KHAM',
    })
    setSelectedApptId(null)
  }

  const editSelectedAppointment = () => {
    const appt = patientAppointments.find(a => a.maLH === selectedApptId)
    if (!appt) return
    const dt = new Date(appt.ngayGio)
    const pad = (n: number) => String(n).padStart(2, '0')
    setApptForm({
      ngay: `${dt.getFullYear()}-${pad(dt.getMonth() + 1)}-${pad(dt.getDate())}`,
      gio: `${pad(dt.getHours())}:${pad(dt.getMinutes())}`,
      maNV: appt.maNV,
      loaiDichVu: appt.loaiDichVu ?? '',
      ghiChu: appt.ghiChu ?? '',
      thoiGianDuKien: appt.thoiGianDuKien,
      trangThai: appt.trangThai,
    })
  }

  const saveAppointment = async () => {
    if (!apptForm.ngay || !apptForm.gio || !apptForm.maNV || !patientInfo.maBN) return
    const payload: AppointmentFormValues = {
      maBN: patientInfo.maBN,
      maNV: apptForm.maNV,
      ngayGio: new Date(`${apptForm.ngay}T${apptForm.gio}:00`).toISOString(),
      loaiDichVu: apptForm.loaiDichVu || undefined,
      ghiChu: apptForm.ghiChu || undefined,
      thoiGianDuKien: apptForm.thoiGianDuKien,
      trangThai: apptForm.trangThai,
    }
    if (selectedApptId) {
      await updateAppointment.mutateAsync({ maLH: selectedApptId, data: payload })
    } else {
      await createAppointment.mutateAsync(payload)
    }
    resetApptForm()
  }

  const deleteSelectedAppointment = async () => {
    if (!selectedApptId) return
    await deleteAppointment.mutateAsync(selectedApptId)
    resetApptForm()
  }

  // reset the appointment form whenever the dialog is opened
  useEffect(() => {
    if (!showAppointment) return
    setApptForm({
      ngay: today, gio: '08:00', maNV: doctors[0]?.maNV ?? '', loaiDichVu: '', ghiChu: '',
      thoiGianDuKien: 30, trangThai: 'CHO_KHAM',
    })
    setSelectedApptId(null)
  }, [showAppointment, doctors, today])

  // inline editing
  const updateRow = (id: number, field: keyof TreatmentRow, value: string | number) => {
    updateRows(prev => prev.map(r => {
      if (r.id !== id) return r
      const updated = { ...r, [field]: value }
      if (field === 'soLuong' || field === 'donGia' || field === 'pct') {
        updated.thanhTien = updated.soLuong * updated.donGia
        updated.giamGia = Math.round(updated.thanhTien * updated.pct / 100)
        updated.phaiTT = updated.thanhTien - updated.giamGia
      }
      return updated
    }))
  }

  const deleteRow = (id: number) => {
    updateRows(prev => prev.filter(r => r.id !== id))
  }

  return (
    <div className="h-full flex flex-col bg-white text-xs relative">
      {/* ── Blue title ──────────────────────────────────────────────────────── */}
      <div className="bg-[#1a4a8a] text-white text-center py-1.5 text-sm font-bold uppercase shrink-0">
        Khám Bệnh - Điều Trị
      </div>

      {/* ── Patient info + tiền sử bệnh (cân xứng 2 cột) ─────────────────── */}
      <div className="shrink-0 grid grid-cols-2 gap-px bg-slate-200 border-b">
        {/* Left: patient info */}
        <div className="bg-white p-2 flex flex-col gap-1.5">
          <div className="text-[10px] font-semibold text-slate-500 uppercase tracking-wide">Thông tin bệnh nhân</div>
          <div className="grid grid-cols-2 gap-x-3 gap-y-1.5 text-xs">
            <div className="flex items-center gap-1">
              <span className="text-slate-500 w-20 shrink-0">Mã hồ sơ</span>
              <Input value={patientInfo.maBN} readOnly className="h-6 text-xs bg-slate-50 flex-1 font-mono" placeholder="Tự động điền" />
            </div>
            <div className="flex items-center gap-1 relative">
              <span className="text-slate-500 w-20 shrink-0">Họ và tên</span>
              <Input
                value={patientInfo.hoTen}
                onChange={e => handlePatientFieldChange('hoTen', e.target.value)}
                onFocus={() => openSuggestions('hoTen')}
                onBlur={() => setSearchField(null)}
                placeholder="Nhập tên bệnh nhân..."
                autoComplete="off"
                className="h-6 text-xs flex-1"
              />
              {searchField === 'hoTen' && searchQuery.trim() && (
                <PatientSuggestions results={searchResults} onSelect={selectPatient} />
              )}
            </div>
            <div className="flex items-center gap-1 relative">
              <span className="text-slate-500 w-20 shrink-0">Điện thoại</span>
              <Input
                value={patientInfo.soDienThoai}
                onChange={e => handlePatientFieldChange('soDienThoai', e.target.value)}
                onFocus={() => openSuggestions('soDienThoai')}
                onBlur={() => setSearchField(null)}
                placeholder="Nhập số điện thoại..."
                autoComplete="off"
                className="h-6 text-xs flex-1"
              />
              {searchField === 'soDienThoai' && searchQuery.trim() && (
                <PatientSuggestions results={searchResults} onSelect={selectPatient} />
              )}
            </div>
            <div className="flex items-center gap-1">
              <span className="text-slate-500 w-20 shrink-0">Địa chỉ</span>
              <Input value={patientInfo.diaChi} readOnly className="h-6 text-xs bg-slate-50 flex-1" />
            </div>
            <div className="col-span-2 flex items-center gap-1">
              <span className="text-slate-500 w-20 shrink-0">Lý do khám</span>
              <Input className="h-6 text-xs flex-1" value={lyDoKham} onChange={e => setLyDoKham(e.target.value)} />
            </div>
          </div>
          <div className="mt-auto pt-1.5 border-t flex items-center gap-2 text-xs">
            <span className="text-slate-500">Tổng tiền</span>
            <span className="font-semibold text-red-600 min-w-[5rem]">{totals.total.toLocaleString('vi-VN')}</span>
            <span className="text-slate-500">Đã T.Toán</span>
            <span className="font-semibold min-w-[3.5rem]">0</span>
            <span className="text-slate-500">Còn nợ</span>
            <span className="font-semibold text-red-600">{totals.debt.toLocaleString('vi-VN')}</span>
          </div>
        </div>

        {/* Right: tiền sử bệnh */}
        <div className="bg-white p-2 flex flex-col gap-1.5">
          <div className="text-[10px] font-semibold text-slate-500 uppercase tracking-wide">Tiền sử bệnh</div>
          <div className="grid grid-cols-2 gap-x-3 gap-y-1.5 text-xs">
            {['Chảy máu lâu', 'Tiểu đường', 'Tim mạch', 'Huyết áp', 'Dị ứng thuốc', 'Phổi', 'Thai sản', 'Thấp khớp', 'Dạ dày', 'Truyền nhiễm'].map(t => (
              <label key={t} className="flex items-center gap-1.5 cursor-pointer">
                <input type="checkbox" className="accent-blue-600 h-3.5 w-3.5" />
                <span>{t}</span>
              </label>
            ))}
          </div>
          <div className="mt-auto pt-1.5 border-t flex flex-col gap-1">
            <span className="text-slate-500 text-[10px] uppercase tracking-wide">Ghi chú tiền sử</span>
            <Input className="h-6 text-xs" placeholder="Ghi chú thêm về tiền sử bệnh..." />
          </div>
        </div>
      </div>

      {/* ── Chẩn đoán + action buttons ─────────────────────────────────────── */}
      <div className="shrink-0 border-b">
        <div className="bg-slate-50 border-b px-3 py-0.5 text-[10px] font-semibold text-slate-600 uppercase">
          Chẩn đoán và Điều trị
        </div>
        <div className="px-3 py-1.5 flex items-center gap-1.5 flex-wrap">
          <span className="text-slate-500 text-[11px]">Ngày khám</span>
          <input
            type="date"
            value={ngayKham}
            onChange={e => setNgayKham(e.target.value)}
            className="h-6 px-1.5 text-xs border border-slate-200 rounded"
          />
          <div className="h-4 w-px bg-slate-200 mx-0.5" />
          <Button size="sm" className="h-7 px-2 bg-green-600 hover:bg-green-700 text-xs gap-1" onClick={() => setShowProcPicker(true)}>
            <Plus className="h-3.5 w-3.5" /> Khám bệnh
          </Button>
          <Button
            size="sm"
            className="h-7 px-2 bg-[#1a4a8a] hover:bg-[#15396b] text-xs gap-1"
            disabled={saveTreatmentRecord.isPending}
            onClick={handleSaveTreatmentRecord}
          >
            <Save className="h-3.5 w-3.5" /> Lưu
          </Button>
          <Button size="sm" variant="outline" className="h-7 px-2 text-xs text-red-500 gap-1">
            <X className="h-3.5 w-3.5" /> Xóa
          </Button>
          <Button size="sm" variant="outline" className="h-7 px-2 text-xs gap-1" onClick={() => setShowPayment(true)}>
            <CreditCard className="h-3.5 w-3.5" /> Thanh toán
          </Button>
          <Button size="sm" variant="outline" className="h-7 px-2 text-xs gap-1" onClick={() => setShowPrescription(true)}>
            <FileText className="h-3.5 w-3.5" /> Đơn thuốc
          </Button>
          <Button size="sm" variant="outline" className="h-7 px-2 text-xs gap-1" onClick={() => setShowAppointment(true)}>
            <Calendar className="h-3.5 w-3.5" /> Lịch hẹn
          </Button>
          <Button size="sm" variant="outline" className="h-7 px-2 text-xs gap-1">
            <Printer className="h-3.5 w-3.5" /> In bệnh án
          </Button>
          <Button size="sm" className="h-7 px-2 bg-green-600 hover:bg-green-700 text-xs" onClick={addVisit}>
            + Lần khám mới
          </Button>
          <div className="h-4 w-px bg-slate-200 mx-0.5" />
          <Button size="sm" variant="outline" className="h-7 px-2 text-xs gap-1">
            <Microscope className="h-3.5 w-3.5" /> PXN
          </Button>
          <Button size="sm" variant="outline" className="h-7 px-2 text-xs gap-1">
            <FileText className="h-3.5 w-3.5" /> X-Quang
          </Button>
          <Button size="sm" variant="outline" className="h-7 px-2 text-xs gap-1" onClick={() => setShowLabOrder(true)}>
            <FlaskConical className="h-3.5 w-3.5" /> Đặt xưởng
          </Button>
        </div>
      </div>

      {/* ── Main split: visit list + treatment table ──────────────────────── */}
      <div className="flex-1 min-h-0 flex overflow-hidden">
        {/* Left: Kế hoạch điều trị */}
        <div className="w-36 shrink-0 border-r flex flex-col min-h-0">
          <div className="bg-slate-50 border-b px-2 py-1 text-[10px] font-semibold text-slate-600">
            Kế hoạch điều trị
          </div>
          <div className="flex-1 overflow-auto">
            <table className="w-full text-[10px]">
              <thead className="bg-slate-100 border-b sticky top-0">
                <tr>
                  <th className="px-2 py-1.5 text-left font-semibold text-slate-500"></th>
                  <th className="px-2 py-1.5 text-left font-semibold text-slate-500">Ngày khám</th>
                </tr>
              </thead>
              <tbody>
                {visits.map((v, i) => (
                  <tr
                    key={v.id}
                    onClick={() => setSelectedVisitId(v.id)}
                    className={cn('border-b cursor-pointer transition-colors', selectedVisitId === v.id ? 'bg-blue-50' : 'hover:bg-slate-50')}
                  >
                    <td className="px-2 py-1.5 text-slate-400">{v.rows.length > 0 ? '▶' : ''}</td>
                    <td className="px-2 py-1.5 text-slate-700 font-medium">
                      {fmtDate(v.ngayKham)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div
            className="border-t px-2 py-1 text-[9px] text-blue-600 cursor-pointer hover:underline flex items-center gap-1"
            onClick={() => setShowExamHistory(true)}
          >
            <History className="h-2.5 w-2.5" /> Xem nhật ký khám bệnh
          </div>
        </div>

        {/* Right: Chi tiết khám bệnh */}
        <div className="flex-1 min-h-0 flex flex-col overflow-hidden">
          <div className="bg-slate-50 border-b px-2 py-1 text-[10px] font-semibold text-slate-600">
            Chi tiết khám bệnh
          </div>
          <div className="flex-1 overflow-auto">
            <table className="w-full text-[10px] min-w-[900px]">
              <thead className="sticky top-0 bg-slate-100 border-b z-10">
                <tr>
                  <th className="px-2 py-1.5 text-left font-semibold text-slate-500 w-20">Lịch liệu trình</th>
                  <th className="px-2 py-1.5 text-left font-semibold text-slate-500 w-28">Chẩn đoán</th>
                  <th className="px-2 py-1.5 text-center font-semibold text-slate-500 w-14">Răng</th>
                  <th className="px-2 py-1.5 text-left font-semibold text-slate-500">Tên thủ thuật</th>
                  <th className="px-2 py-1.5 text-left font-semibold text-slate-500 w-28">Nội dung</th>
                  <th className="px-2 py-1.5 text-left font-semibold text-slate-500 w-28">Bác sĩ - Trợ thủ</th>
                  <th className="px-2 py-1.5 text-center font-semibold text-slate-500 w-10">SL</th>
                  <th className="px-2 py-1.5 text-right font-semibold text-slate-500 w-20">Đơn giá</th>
                  <th className="px-2 py-1.5 text-right font-semibold text-slate-500 w-20">Thành tiền</th>
                  <th className="px-2 py-1.5 text-center font-semibold text-slate-500 w-10">%</th>
                  <th className="px-2 py-1.5 text-right font-semibold text-slate-500 w-18">Giảm giá</th>
                  <th className="px-2 py-1.5 text-right font-semibold text-slate-500 w-20">Phải T.toán</th>
                  <th className="w-6"></th>
                </tr>
              </thead>
              <tbody>
                {rows.length === 0 && (
                  <tr><td colSpan={13} className="text-center py-6 text-slate-300">Chưa có thủ thuật — bấm "Khám bệnh" để thêm</td></tr>
                )}
                {rows.map((r, i) => (
                  <tr key={r.id} className="border-b hover:bg-slate-50">
                    <td className="px-2 py-1 text-blue-600 underline cursor-pointer">Lịch liệu trình</td>
                    <td className="px-1 py-0.5">
                      <input
                        className="w-full border border-transparent hover:border-slate-300 focus:border-blue-400 rounded px-1 py-0.5 focus:outline-none bg-transparent"
                        value={r.chanDoanChiTiet}
                        onChange={e => updateRow(r.id, 'chanDoanChiTiet', e.target.value)}
                      />
                    </td>
                    <td className="px-1 py-0.5 text-center">
                      <button
                        className="text-blue-600 underline hover:text-blue-800 font-medium"
                        onClick={() => setShowDentalChart({ rowId: r.id })}
                      >
                        {r.rang || '...'}
                      </button>
                    </td>
                    <td className="px-2 py-1 font-medium text-slate-700">{r.tenThuThuat}</td>
                    <td className="px-1 py-0.5">
                      <input
                        className="w-full border border-transparent hover:border-slate-300 focus:border-blue-400 rounded px-1 py-0.5 focus:outline-none bg-transparent"
                        value={r.noiDung}
                        onChange={e => updateRow(r.id, 'noiDung', e.target.value)}
                      />
                    </td>
                    <td className="px-1 py-0.5">
                      <button
                        className="w-full text-left text-blue-600 hover:underline truncate"
                        onClick={() => setShowDoctorPicker({ rowId: r.id })}
                      >
                        {r.bacSi || '—'}
                      </button>
                    </td>
                    <td className="px-1 py-0.5 text-center">
                      <input
                        type="number"
                        min={1}
                        className="w-10 text-center border border-transparent hover:border-slate-300 focus:border-blue-400 rounded px-0.5 focus:outline-none bg-transparent"
                        value={r.soLuong}
                        onChange={e => updateRow(r.id, 'soLuong', Number(e.target.value))}
                      />
                    </td>
                    <td className="px-2 py-1 text-right text-slate-600">{r.donGia.toLocaleString('vi-VN')}</td>
                    <td className="px-2 py-1 text-right font-medium">{r.thanhTien.toLocaleString('vi-VN')}</td>
                    <td className="px-1 py-0.5 text-center">
                      <input
                        type="number"
                        min={0}
                        max={100}
                        className="w-9 text-center border border-transparent hover:border-slate-300 focus:border-blue-400 rounded px-0.5 focus:outline-none bg-transparent"
                        value={r.pct}
                        onChange={e => updateRow(r.id, 'pct', Number(e.target.value))}
                      />
                    </td>
                    <td className="px-2 py-1 text-right text-slate-500">{r.giamGia > 0 ? r.giamGia.toLocaleString('vi-VN') : '0'}</td>
                    <td className="px-2 py-1 text-right font-semibold text-red-600">{r.phaiTT.toLocaleString('vi-VN')}</td>
                    <td className="px-1 text-center">
                      <button onClick={() => deleteRow(r.id)} className="text-red-400 hover:text-red-600">
                        <X className="h-3 w-3" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* ── Footer totals ─────────────────────────────────────────────────── */}
      <div className="shrink-0 border-t bg-slate-50 px-3 py-1.5 flex items-center gap-4 text-xs">
        <div className="flex items-center gap-1">
          <span className="text-slate-500">Đánh giá đợt điều trị của khách hàng</span>
          <label className="flex items-center gap-1 ml-2 cursor-pointer">
            <input type="checkbox" className="accent-red-500" /> <span className="text-red-600 font-semibold">Đã xong</span>
          </label>
        </div>
        <div className="h-4 w-px bg-slate-200" />
        <span className="text-slate-500">Nộp tạm ứng</span>
        <span className="font-semibold w-16 text-right">0</span>
        <span className="text-slate-500">Tạm ứng còn dư</span>
        <span className="font-semibold w-16 text-right">0</span>
        <div className="h-4 w-px bg-slate-200" />
        <span className="text-slate-500">Tổng thanh toán</span>
        <span className="font-bold text-red-600 w-24 text-right">{totals.total.toLocaleString('vi-VN')}</span>
        <span className="text-slate-500">Tổng KM</span>
        <span className="font-semibold w-12 text-right">0</span>
        <span className="text-slate-500">Đã thanh toán</span>
        <span className="font-semibold w-16 text-right">0</span>
        <span className="text-slate-500">Còn nợ</span>
        <span className="font-bold text-red-600 w-24 text-right">{totals.debt.toLocaleString('vi-VN')}</span>
      </div>

      {/* ══════════════════════════════════════════════════════════════════════
          DIALOG 1: Procedure Picker
      ══════════════════════════════════════════════════════════════════════ */}
      {showProcPicker && (
        <div className="absolute inset-0 z-50 flex items-start justify-center overflow-y-auto py-4 bg-black/40">
          <div className="bg-white rounded shadow-2xl w-[850px] flex flex-col" style={{ maxHeight: 'calc(100vh - 8rem)' }}>
            <div className="bg-slate-300 px-4 py-1.5 rounded-t flex items-center justify-between">
              <span className="text-sm font-semibold text-slate-700">Thông tin chẩn đoán và Điều trị</span>
              <button onClick={() => { setSelectedProcs([]); setShowProcPicker(false) }}><X className="h-4 w-4 text-slate-500" /></button>
            </div>
            <div className="bg-[#1a4a8a] text-white text-center py-1.5 text-sm font-bold uppercase">
              Chọn Thủ Thuật Điều Trị
            </div>
            <div className="flex flex-1 overflow-hidden">
              {/* Groups */}
              <div className="w-52 border-r flex flex-col">
                <div className="bg-slate-100 border-b px-3 py-1.5 text-[10px] font-semibold text-slate-600 uppercase">Nhóm thủ thuật</div>
                <div className="flex-1 overflow-auto">
                  <table className="w-full text-xs">
                    <thead className="bg-slate-50 border-b sticky top-0">
                      <tr>
                        <th className="text-center px-2 py-1.5 text-slate-500 font-semibold w-8">#</th>
                        <th className="text-left px-2 py-1.5 text-slate-500 font-semibold">Tên nhóm</th>
                      </tr>
                    </thead>
                    <tbody>
                      {procedureGroups.map((g, i) => (
                        <tr key={g} onClick={() => setSelectedGroup(g)}
                          className={cn('border-b cursor-pointer', selectedGroup === g ? 'bg-blue-50 text-blue-700' : 'hover:bg-slate-50')}>
                          <td className="px-2 py-1.5 text-center">{i + 1}</td>
                          <td className="px-2 py-1.5 font-medium">{g}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Right: procedures + selected */}
              <div className="flex-1 flex flex-col">
                {/* Procedures for group */}
                <div className="flex-1 overflow-auto border-b">
                  <div className="bg-slate-100 border-b px-3 py-1.5 text-[10px] font-semibold text-slate-600 uppercase">Thủ thuật</div>
                  <table className="w-full text-xs">
                    <thead className="bg-slate-50 border-b sticky top-0">
                      <tr>
                        <th className="text-center px-2 py-1.5 text-slate-500 font-semibold w-8">#</th>
                        <th className="text-left px-3 py-1.5 text-slate-500 font-semibold">Tên thủ thuật</th>
                        <th className="text-right px-3 py-1.5 text-slate-500 font-semibold w-24">Đơn giá</th>
                        <th className="text-right px-3 py-1.5 text-slate-500 font-semibold w-20">Giảm giá</th>
                      </tr>
                    </thead>
                    <tbody>
                      {procedures.filter(p => (p.nhom || 'Khác') === selectedGroup).map((p, i) => {
                        const isChosen = !!selectedProcs.find(x => x.id === p.maThuThuat)
                        return (
                          <tr key={p.maThuThuat} onClick={() => toggleProc({ id: p.maThuThuat, name: p.tenThuThuat, price: p.giaDichVu })}
                            className={cn('border-b cursor-pointer', isChosen ? 'bg-teal-50 text-teal-700' : 'hover:bg-slate-50')}>
                            <td className="px-2 py-1.5 text-center">{isChosen ? '▶' : i + 1}</td>
                            <td className="px-3 py-1.5 font-medium">{p.tenThuThuat}</td>
                            <td className="px-3 py-1.5 text-right">{p.giaDichVu.toLocaleString('vi-VN')}</td>
                            <td className="px-3 py-1.5 text-right text-slate-400">0</td>
                          </tr>
                        )
                      })}
                    </tbody>
                  </table>
                </div>

                {/* Selected procedures */}
                <div className="h-44 overflow-auto">
                  <div className="bg-teal-50 border-b px-3 py-1.5 text-[10px] font-semibold text-teal-700 uppercase">Thủ thuật được lựa chọn</div>
                  <table className="w-full text-xs">
                    <thead className="bg-slate-50 border-b sticky top-0">
                      <tr>
                        <th className="text-center px-2 py-1.5 text-slate-500 w-8">#</th>
                        <th className="text-left px-3 py-1.5 text-slate-500">Tên thủ thuật</th>
                        <th className="text-center px-2 py-1.5 text-slate-500 w-12">S.Lượng</th>
                        <th className="text-right px-3 py-1.5 text-slate-500 w-24">Đơn giá</th>
                        <th className="text-right px-3 py-1.5 text-slate-500 w-24">Thành tiền</th>
                        <th className="w-6"></th>
                      </tr>
                    </thead>
                    <tbody>
                      {selectedProcs.map((p, i) => (
                        <tr key={p.id} className="border-b">
                          <td className="px-2 py-1 text-center text-teal-600">▶ {i + 1}</td>
                          <td className="px-3 py-1 font-medium">{p.name}</td>
                          <td className="px-2 py-1 text-center">
                            <input type="number" min={1} value={p.qty}
                              onChange={e => setSelectedProcs(prev => prev.map(x => x.id === p.id ? { ...x, qty: Number(e.target.value) } : x))}
                              className="w-10 text-center border rounded text-xs px-0.5" />
                          </td>
                          <td className="px-3 py-1 text-right">{p.price.toLocaleString('vi-VN')}</td>
                          <td className="px-3 py-1 text-right font-semibold">{(p.qty * p.price).toLocaleString('vi-VN')}</td>
                          <td className="px-1 text-center"><button onClick={() => toggleProc(p)}><X className="h-3 w-3 text-red-400 hover:text-red-600" /></button></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
            <div className="border-t px-4 py-2 flex justify-end gap-2 bg-slate-50">
              <Button size="sm" className="h-8 bg-[#1a4a8a] text-xs gap-1" disabled={selectedProcs.length === 0} onClick={confirmProcedures}>
                <Save className="h-3.5 w-3.5" /> Xác nhận ({selectedProcs.length})
              </Button>
              <Button size="sm" variant="outline" className="h-8 text-xs gap-1 text-red-500" onClick={() => { setSelectedProcs([]); setShowProcPicker(false) }}>
                <X className="h-3.5 w-3.5" /> Đóng lại
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* ══════════════════════════════════════════════════════════════════════
          DIALOG 2: Dental Chart
      ══════════════════════════════════════════════════════════════════════ */}
      {showDentalChart && (
        <div className="absolute inset-0 z-50 flex items-start justify-center overflow-y-auto py-4 bg-black/40">
          <div className="bg-white rounded shadow-2xl w-[700px] flex flex-col">
            <div className="bg-slate-200 px-4 py-1.5 rounded-t flex items-center justify-between">
              <span className="text-sm font-semibold text-slate-600">Sơ đồ hàm răng</span>
              <button onClick={() => setShowDentalChart(null)}><X className="h-4 w-4 text-slate-500" /></button>
            </div>
            <div className="p-4">
              <div className="flex items-center gap-4 mb-3 text-xs">
                <label className="flex items-center gap-1 cursor-pointer"><input type="checkbox" defaultChecked className="accent-blue-600 h-3 w-3" /> Hàm người lớn</label>
                <label className="flex items-center gap-1 cursor-pointer"><input type="checkbox" className="accent-blue-600 h-3 w-3" /> Hàm trẻ em</label>
              </div>
              {/* Children upper */}
              <div className="flex justify-center gap-0.5 mb-1">
                {TEETH_CHILD_UPPER.map(t => (
                  <button key={t} onClick={() => setSelectedTeeth(prev => prev.includes(t) ? prev.filter(x => x !== t) : [...prev, t])}
                    className={cn('w-12 h-14 border rounded text-[10px] font-mono flex flex-col items-center justify-end pb-0.5 transition-colors',
                      selectedTeeth.includes(t) ? 'bg-teal-500 border-teal-600 text-white' : 'bg-slate-100 border-slate-300 hover:bg-teal-100')}>
                    <span className="text-[10px] font-bold">{t}</span>
                  </button>
                ))}
              </div>
              {/* Adult upper */}
              <div className="flex justify-center gap-0.5 mb-1">
                {TEETH_ADULT_UPPER.map(t => (
                  <button key={t} onClick={() => setSelectedTeeth(prev => prev.includes(t) ? prev.filter(x => x !== t) : [...prev, t])}
                    className={cn('w-10 h-16 border rounded text-[10px] font-mono flex flex-col items-center justify-end pb-0.5 transition-colors',
                      selectedTeeth.includes(t) ? 'bg-teal-500 border-teal-600 text-white' : 'bg-white border-slate-300 hover:bg-teal-50')}>
                    <div className="text-[9px] text-slate-400 mb-auto pt-0.5">
                      {t === '18' || t === '28' ? '🦷' : ''}
                    </div>
                    <span className="text-[10px] font-bold">{t}</span>
                  </button>
                ))}
              </div>
              {/* Adult lower */}
              <div className="flex justify-center gap-0.5 mb-1">
                {TEETH_ADULT_LOWER.map(t => (
                  <button key={t} onClick={() => setSelectedTeeth(prev => prev.includes(t) ? prev.filter(x => x !== t) : [...prev, t])}
                    className={cn('w-10 h-16 border rounded text-[10px] font-mono flex flex-col items-start pt-0.5 pl-1 transition-colors',
                      selectedTeeth.includes(t) ? 'bg-teal-500 border-teal-600 text-white' : 'bg-white border-slate-300 hover:bg-teal-50')}>
                    <span className="text-[10px] font-bold">{t}</span>
                  </button>
                ))}
              </div>
              {/* Children lower */}
              <div className="flex justify-center gap-0.5">
                {TEETH_CHILD_LOWER.map(t => (
                  <button key={t} onClick={() => setSelectedTeeth(prev => prev.includes(t) ? prev.filter(x => x !== t) : [...prev, t])}
                    className={cn('w-12 h-14 border rounded text-[10px] font-mono flex flex-col items-center justify-start pt-0.5 transition-colors',
                      selectedTeeth.includes(t) ? 'bg-teal-500 border-teal-600 text-white' : 'bg-slate-100 border-slate-300 hover:bg-teal-100')}>
                    <span className="text-[10px] font-bold">{t}</span>
                  </button>
                ))}
              </div>
              {selectedTeeth.length > 0 && (
                <div className="mt-3 text-xs text-center text-teal-700 font-semibold">
                  Đã chọn: {selectedTeeth.join(', ')}
                </div>
              )}
            </div>
            <div className="border-t px-4 py-2 flex justify-end gap-2 bg-slate-50">
              <Button size="sm" className="h-8 bg-teal-600 text-xs gap-1" onClick={confirmTeeth}>
                <Save className="h-3.5 w-3.5" /> Xác nhận
              </Button>
              <Button size="sm" variant="outline" className="h-8 text-xs gap-1 text-red-500" onClick={() => { setSelectedTeeth([]); setShowDentalChart(null) }}>
                <X className="h-3.5 w-3.5" /> Đóng lại
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* ══════════════════════════════════════════════════════════════════════
          DIALOG 3: Doctor / Assistant Picker
      ══════════════════════════════════════════════════════════════════════ */}
      {showDoctorPicker && (
        <div className="absolute inset-0 z-50 flex items-start justify-center overflow-y-auto py-4 bg-black/40">
          <div className="bg-white rounded shadow-2xl w-[560px] flex flex-col">
            <div className="bg-slate-300 px-4 py-1.5 rounded-t flex items-center justify-between">
              <span className="text-sm font-semibold text-slate-700">Chọn bác sĩ - Trợ thủ thực hiện</span>
              <button onClick={() => setShowDoctorPicker(null)}><X className="h-4 w-4 text-slate-500" /></button>
            </div>
            <div className="p-4 flex flex-col gap-3">
              {/* Doctors */}
              <div className="bg-[#1a4a8a] text-white text-center py-1 text-xs font-bold uppercase">Bác sĩ thực hiện</div>
              <div className="flex gap-2 items-start">
                <div className="flex-1 border rounded overflow-hidden">
                  <table className="w-full text-xs"><thead className="bg-slate-100 border-b"><tr><th className="px-3 py-1.5 text-left text-slate-500 font-semibold">#</th><th className="px-3 py-1.5 text-left text-slate-500 font-semibold">Tên bác sĩ</th></tr></thead>
                    <tbody>{MOCK_DOCTORS.map((d, i) => (
                      <tr key={d} onClick={() => setChosenDoctors(prev => prev.includes(d) ? prev : [...prev, d])}
                        className={cn('border-b cursor-pointer', chosenDoctors.includes(d) ? 'bg-blue-50' : 'hover:bg-slate-50')}>
                        <td className="px-3 py-1.5">{i + 1}</td><td className="px-3 py-1.5">{d}</td>
                      </tr>
                    ))}</tbody>
                  </table>
                </div>
                <div className="flex flex-col gap-1.5 justify-center pt-4">
                  <button className="h-7 px-2 border rounded text-xs hover:bg-slate-100">=&gt;</button>
                  <button className="h-7 px-2 border rounded text-xs hover:bg-slate-100" onClick={() => setChosenDoctors([])}>&lt;=</button>
                </div>
                <div className="flex-1 border rounded overflow-hidden min-h-[80px]">
                  <div className="bg-slate-100 border-b px-3 py-1.5 text-xs font-semibold text-slate-500">Bác sĩ được chọn</div>
                  {chosenDoctors.map(d => (
                    <div key={d} className="px-3 py-1.5 text-xs border-b flex items-center justify-between">
                      {d}
                      <button onClick={() => setChosenDoctors(prev => prev.filter(x => x !== d))} className="text-red-400 hover:text-red-600"><X className="h-3 w-3" /></button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Assistants */}
              <div className="bg-[#1a4a8a] text-white text-center py-1 text-xs font-bold uppercase">Trợ thủ</div>
              <div className="flex gap-2 items-start">
                <div className="flex-1 border rounded overflow-hidden">
                  <table className="w-full text-xs"><thead className="bg-slate-100 border-b"><tr><th className="px-3 py-1.5 text-left text-slate-500 font-semibold">Trợ thủ</th></tr></thead>
                    <tbody>{MOCK_ASSISTANTS.map(a => (
                      <tr key={a} onClick={() => setChosenAssistants(prev => prev.includes(a) ? prev : [...prev, a])}
                        className={cn('border-b cursor-pointer', chosenAssistants.includes(a) ? 'bg-blue-50' : 'hover:bg-slate-50')}>
                        <td className="px-3 py-1.5">{a}</td>
                      </tr>
                    ))}</tbody>
                  </table>
                </div>
                <div className="flex flex-col gap-1.5 justify-center pt-2">
                  <button className="h-7 px-2 border rounded text-xs hover:bg-slate-100">=&gt;</button>
                  <button className="h-7 px-2 border rounded text-xs hover:bg-slate-100" onClick={() => setChosenAssistants([])}>&lt;=</button>
                </div>
                <div className="flex-1 border rounded overflow-hidden min-h-[60px]">
                  <div className="bg-slate-100 border-b px-3 py-1.5 text-xs font-semibold text-slate-500">Trợ thủ được chọn</div>
                  {chosenAssistants.map(a => (
                    <div key={a} className="px-3 py-1.5 text-xs border-b flex items-center justify-between">
                      {a}
                      <button onClick={() => setChosenAssistants(prev => prev.filter(x => x !== a))} className="text-red-400 hover:text-red-600"><X className="h-3 w-3" /></button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
            <div className="border-t px-4 py-2 flex justify-end gap-2 bg-slate-50">
              <Button size="sm" className="h-8 bg-[#1a4a8a] text-xs gap-1" onClick={confirmDoctor}>
                <Save className="h-3.5 w-3.5" /> Xác nhận
              </Button>
              <Button size="sm" variant="outline" className="h-8 text-xs gap-1 text-red-500" onClick={() => setShowDoctorPicker(null)}>
                <X className="h-3.5 w-3.5" /> Đóng lại
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* ══════════════════════════════════════════════════════════════════════
          DIALOG 4: Payment Receipt (Phiếu thu)
      ══════════════════════════════════════════════════════════════════════ */}
      {showPayment && (
        <div className="absolute inset-0 z-50 flex items-start justify-center overflow-y-auto py-4 bg-black/40">
          <div className="bg-white rounded shadow-2xl w-[560px] flex flex-col">
            <div className="bg-slate-300 px-4 py-1.5 rounded-t flex items-center justify-between">
              <span className="text-sm font-semibold text-slate-700">Phiếu thu</span>
              <button onClick={() => setShowPayment(false)}><X className="h-4 w-4 text-slate-500" /></button>
            </div>
            <div className="bg-[#1a4a8a] text-white text-center py-1.5 text-sm font-bold uppercase">Phiếu Thu</div>
            <div className="p-4 flex flex-col gap-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div className="flex items-center gap-2">
                  <label className="text-slate-500 w-20 shrink-0">Ngày thu</label>
                  <Input type="datetime-local" defaultValue={`${today}T08:00`} className="h-7 text-xs flex-1" />
                </div>
                <div className="flex items-center gap-2">
                  <label className="text-slate-500 w-24 shrink-0">Loại khoản thu</label>
                  <select className="h-7 px-1.5 text-xs border border-slate-200 rounded flex-1">
                    <option>Thu khám bệnh</option>
                    <option>Thu tạm ứng</option>
                    <option>Thu nợ</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="flex items-center gap-2">
                  <label className="text-slate-500 w-20 shrink-0">Người nộp</label>
                  <Input value={patientInfo.hoTen} readOnly className="h-7 text-xs flex-1 bg-slate-50" />
                </div>
                <div className="flex items-center gap-2">
                  <label className="text-slate-500 w-8 shrink-0">SĐT</label>
                  <Input value={patientInfo.soDienThoai} readOnly className="h-7 text-xs flex-1 bg-slate-50" />
                </div>
              </div>
              <div className="flex items-center gap-2">
                <label className="text-slate-500 w-20 shrink-0">Địa chỉ</label>
                <Input value={patientInfo.diaChi} readOnly className="h-7 text-xs flex-1 bg-slate-50" />
              </div>
              <div className="flex flex-col gap-1">
                <label className="text-slate-500">Nội dung</label>
                <textarea
                  defaultValue={`Thu tiền khám bệnh của bệnh nhân ${patientInfo.hoTen} ngày khám ${fmtDate(today)}`}
                  rows={2}
                  className="text-xs border border-slate-200 rounded px-2 py-1.5 resize-none focus:outline-none focus:ring-1 focus:ring-blue-500"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="flex items-center gap-2">
                  <label className="text-slate-500 w-20 shrink-0">Số tiền</label>
                  <Input type="number" defaultValue={totals.debt} className="h-7 text-xs flex-1 font-semibold" />
                </div>
                <div className="flex items-center gap-2">
                  <label className="text-slate-500 w-24 shrink-0">Nhân viên thu</label>
                  <select className="h-7 px-1.5 text-xs border border-slate-200 rounded flex-1">
                    {MOCK_DOCTORS.map(d => <option key={d}>{d}</option>)}
                  </select>
                </div>
              </div>
              <div className="flex gap-4">
                <label className="flex items-center gap-1 cursor-pointer"><input type="checkbox" className="accent-blue-600 h-3 w-3" /> Sử dụng tiền tạm ứng</label>
                <label className="flex items-center gap-1 cursor-pointer"><input type="checkbox" className="accent-blue-600 h-3 w-3" /> Thu tiền nợ</label>
              </div>
              <div className="flex gap-4">
                {[{ value: 'cash', label: 'Thanh toán tiền mặt' }, { value: 'bank', label: 'Chuyển khoản' }, { value: 'card', label: 'Quẹt thẻ' }].map(m => (
                  <label key={m.value} className="flex items-center gap-1 cursor-pointer">
                    <input type="radio" name="payMethod" checked={paymentMethod === m.value} onChange={() => setPaymentMethod(m.value as 'cash' | 'bank' | 'card')} className="accent-blue-600" />
                    <span>{m.label}</span>
                  </label>
                ))}
              </div>
            </div>
            <div className="border-t px-4 py-2 flex justify-end gap-2 bg-slate-50">
              <Button size="sm" className="h-8 bg-[#1a4a8a] text-xs gap-1" onClick={() => setShowPayment(false)}>
                <Save className="h-3.5 w-3.5" /> Lưu
              </Button>
              <Button size="sm" variant="outline" className="h-8 text-xs gap-1" onClick={() => setShowPayment(false)}>
                <Printer className="h-3.5 w-3.5" /> Lưu và in
              </Button>
              <Button size="sm" variant="outline" className="h-8 text-xs gap-1 text-red-500" onClick={() => setShowPayment(false)}>
                <X className="h-3.5 w-3.5" /> Đóng lại
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* ══════════════════════════════════════════════════════════════════════
          DIALOG 5: Prescription
      ══════════════════════════════════════════════════════════════════════ */}
      {showPrescription && (
        <div className="absolute inset-0 z-50 flex items-start justify-center overflow-y-auto py-4 bg-black/40">
          <div className="bg-white rounded shadow-2xl w-[90%] max-w-5xl flex flex-col" style={{ maxHeight: 'calc(100vh - 8rem)' }}>
            <div className="bg-slate-300 px-4 py-1 rounded-t flex items-center justify-between shrink-0">
              <span className="text-sm font-semibold text-slate-700">Kê đơn thuốc cho bệnh nhân: {patientInfo.hoTen}</span>
              <button onClick={() => setShowPrescription(false)}><X className="h-4 w-4 text-slate-500" /></button>
            </div>
            {/* Patient info strip */}
            <div className="shrink-0 border-b px-4 py-2 grid grid-cols-4 gap-2 text-xs bg-slate-50">
              <div className="flex items-center gap-1"><span className="text-slate-500">Mã hồ sơ:</span><span className="font-medium">{patientInfo.maBN}</span></div>
              <div className="flex items-center gap-1"><span className="text-slate-500">Họ và tên:</span><span className="font-medium">{patientInfo.hoTen}</span></div>
              <div className="flex items-center gap-1"><span className="text-slate-500">Giới tính:</span><span>{patientInfo.gioiTinh === 'Nu' ? 'Nữ' : patientInfo.gioiTinh}</span></div>
              <div className="flex items-center gap-1"><span className="text-slate-500">ĐT:</span><span>{patientInfo.soDienThoai}</span></div>
            </div>

            <div className="flex-1 min-h-0 flex overflow-hidden">
              {/* Left: templates */}
              <div className="w-48 border-r flex flex-col shrink-0">
                <div className="bg-slate-50 border-b px-3 py-1.5 text-[10px] font-semibold text-slate-600 uppercase">Danh sách mẫu đơn thuốc</div>
                <div className="flex-1 overflow-auto">
                  {MOCK_TEMPLATES.map((t, i) => (
                    <div key={t.id} onClick={() => setSelectedTemplateId(t.id)}
                      className={cn('px-3 py-2 text-xs border-b cursor-pointer', selectedTemplateId === t.id ? 'bg-blue-50 text-blue-700 font-semibold' : 'hover:bg-slate-50')}>
                      {i + 1}. {t.name}
                    </div>
                  ))}
                </div>
              </div>

              {/* Middle: template detail + drug catalog */}
              <div className="flex-1 flex flex-col overflow-hidden">
                {/* Template detail */}
                <div className="h-40 border-b overflow-auto">
                  <div className="bg-slate-50 border-b px-3 py-1.5 text-[10px] font-semibold text-slate-600 uppercase">Chi tiết mẫu đơn thuốc</div>
                  <table className="w-full text-xs">
                    <thead className="bg-slate-50 border-b sticky top-0"><tr>
                      <th className="px-3 py-1.5 text-left font-semibold text-slate-500">Tên thuốc</th>
                      <th className="px-3 py-1.5 text-center font-semibold text-slate-500 w-16">Số lượng</th>
                      <th className="px-3 py-1.5 text-left font-semibold text-slate-500">Hướng dẫn sử dụng</th>
                    </tr></thead>
                    <tbody>{(selectedTemplate?.items ?? []).map((item, i) => (
                      <tr key={i} className="border-b">
                        <td className="px-3 py-1.5">{item.name}</td>
                        <td className="px-3 py-1.5 text-center">{item.qty}</td>
                        <td className="px-3 py-1.5 text-slate-500">{item.usage}</td>
                      </tr>
                    ))}</tbody>
                  </table>
                </div>
                {/* Apply template button */}
                <div className="border-b px-3 py-1.5 shrink-0">
                  <Button size="sm" className="h-7 text-xs bg-[#1a4a8a]" disabled={!selectedTemplate} onClick={applyTemplate}>
                    Kê đơn thuốc cho bệnh nhân theo mẫu đơn thuốc đang chọn
                  </Button>
                </div>
                {/* Drug catalog */}
                <div className="flex-1 overflow-auto">
                  <div className="bg-slate-50 border-b px-3 py-1.5 text-[10px] font-semibold text-slate-600 uppercase">Danh mục thuốc</div>
                  <table className="w-full text-xs">
                    <thead className="bg-slate-50 border-b sticky top-0"><tr>
                      <th className="px-3 py-1.5 text-left font-semibold text-slate-500">Tên thuốc</th>
                      <th className="px-3 py-1.5 text-center font-semibold text-slate-500 w-16">Đơn vị</th>
                    </tr></thead>
                    <tbody>{MOCK_MEDICINES.map(m => (
                      <tr key={m.name} onClick={() => addMedicine(m.name)} className="border-b cursor-pointer hover:bg-slate-50">
                        <td className="px-3 py-1.5">{m.name}</td>
                        <td className="px-3 py-1.5 text-center text-slate-500">{m.unit}</td>
                      </tr>
                    ))}</tbody>
                  </table>
                </div>
              </div>

              {/* >> << transfer */}
              <div className="w-10 flex flex-col items-center justify-center gap-2 border-x shrink-0">
                <button className="h-7 w-7 border rounded text-xs hover:bg-slate-100 font-bold">&gt;&gt;</button>
                <button className="h-7 w-7 border rounded text-xs hover:bg-slate-100 font-bold" onClick={() => setPatientPrescription([])}>&lt;&lt;</button>
              </div>

              {/* Right: patient prescription */}
              <div className="w-72 shrink-0 flex flex-col overflow-hidden">
                <div className="bg-slate-50 border-b px-3 py-1.5 text-[10px] font-semibold text-slate-600 uppercase">Đơn thuốc cho bệnh nhân</div>
                <div className="flex-1 overflow-auto">
                  <table className="w-full text-xs">
                    <thead className="bg-slate-50 border-b sticky top-0"><tr>
                      <th className="px-2 py-1.5 text-left font-semibold text-slate-500">Tên thuốc</th>
                      <th className="px-2 py-1.5 text-center font-semibold text-slate-500 w-10">SL</th>
                      <th className="px-2 py-1.5 text-left font-semibold text-slate-500">Hướng dẫn</th>
                      <th className="w-5"></th>
                    </tr></thead>
                    <tbody>{patientPrescription.map(item => (
                      <tr key={item.name} className="border-b">
                        <td className="px-2 py-1">{item.name}</td>
                        <td className="px-2 py-1 text-center">
                          <input type="number" min={1} value={item.qty}
                            onChange={e => setPatientPrescription(prev => prev.map(i => i.name === item.name ? { ...i, qty: Number(e.target.value) } : i))}
                            className="w-8 text-center border rounded text-xs" />
                        </td>
                        <td className="px-2 py-1 text-slate-500 truncate max-w-[100px]">{item.usage}</td>
                        <td className="px-1"><button onClick={() => removeMedicine(item.name)}><X className="h-3 w-3 text-red-400" /></button></td>
                      </tr>
                    ))}</tbody>
                  </table>
                </div>
                <div className="border-t p-2">
                  <label className="text-[10px] text-slate-500 block mb-0.5">Lời dặn</label>
                  <textarea rows={2} className="w-full text-xs border border-slate-200 rounded px-1.5 py-1 resize-none" />
                </div>
              </div>
            </div>

            <div className="border-t px-4 py-2 flex justify-end gap-2 bg-slate-50 shrink-0">
              <Button size="sm" variant="outline" className="h-8 text-xs gap-1">
                <Printer className="h-3.5 w-3.5" /> In đơn thuốc
              </Button>
              <Button size="sm" variant="outline" className="h-8 text-xs gap-1 text-red-500" onClick={() => setShowPrescription(false)}>
                <X className="h-3.5 w-3.5" /> Đóng lại
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* ══════════════════════════════════════════════════════════════════════
          DIALOG 6: Appointment Scheduling
      ══════════════════════════════════════════════════════════════════════ */}
      {showAppointment && (
        <div className="absolute inset-0 z-50 flex items-start justify-center overflow-y-auto py-4 bg-black/40">
          <div className="bg-white rounded shadow-2xl w-[640px] flex flex-col">
            <div className="bg-slate-300 px-4 py-1.5 rounded-t flex items-center justify-between">
              <span className="text-sm font-semibold text-slate-700">Đặt hẹn bệnh nhân</span>
              <button onClick={() => setShowAppointment(false)}><X className="h-4 w-4 text-slate-500" /></button>
            </div>
            <div className="bg-[#1a4a8a] text-white text-center py-1.5 text-sm font-bold uppercase">Đặt Lịch Hẹn</div>
            <div className="p-4 flex flex-col gap-3 text-xs">
              {!patientInfo.maBN && (
                <div className="text-amber-600 bg-amber-50 border border-amber-200 rounded px-2 py-1.5 text-[11px]">
                  Vui lòng chọn bệnh nhân ở phần "Thông tin bệnh nhân" trước khi đặt lịch hẹn.
                </div>
              )}
              <div className="text-[10px] font-semibold text-slate-600 uppercase">Thông tin chi tiết</div>
              <div className="grid grid-cols-2 gap-3">
                <div className="flex items-center gap-2">
                  <label className="text-slate-500 w-20 shrink-0">Ngày hẹn</label>
                  <input type="date" value={apptForm.ngay} onChange={e => setApptForm(f => ({ ...f, ngay: e.target.value }))}
                    className="h-7 px-1.5 text-xs border border-slate-200 rounded flex-1" />
                </div>
                <div className="flex items-center gap-2">
                  <label className="text-slate-500 w-20 shrink-0">Giờ hẹn</label>
                  <input type="time" value={apptForm.gio} onChange={e => setApptForm(f => ({ ...f, gio: e.target.value }))}
                    className="h-7 px-1.5 text-xs border border-slate-200 rounded flex-1" />
                </div>
                <div className="flex items-center gap-2">
                  <label className="text-slate-500 w-20 shrink-0">Bác sĩ</label>
                  <select value={apptForm.maNV} onChange={e => setApptForm(f => ({ ...f, maNV: e.target.value }))}
                    className="h-7 px-1.5 text-xs border border-slate-200 rounded flex-1">
                    <option value="">-- Chọn bác sĩ --</option>
                    {doctors.map(d => <option key={d.maNV} value={d.maNV}>{d.hoTen} ({d.chucVu})</option>)}
                  </select>
                </div>
                <div className="flex items-center gap-2">
                  <label className="text-slate-500 w-20 shrink-0">Thời gian</label>
                  <input type="number" min={5} step={5} value={apptForm.thoiGianDuKien}
                    onChange={e => setApptForm(f => ({ ...f, thoiGianDuKien: Number(e.target.value) }))}
                    className="h-7 px-1.5 text-xs border border-slate-200 rounded flex-1" />
                  <span className="text-slate-400 text-[10px] shrink-0">phút</span>
                </div>
                <div className="flex items-center gap-2 col-span-2">
                  <label className="text-slate-500 w-20 shrink-0">Trạng thái</label>
                  <select value={apptForm.trangThai} onChange={e => setApptForm(f => ({ ...f, trangThai: e.target.value as TrangThaiLichHen }))}
                    className="h-7 px-1.5 text-xs border border-slate-200 rounded flex-1">
                    {APPT_STATUS_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
                  </select>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <label className="text-slate-500 w-20 shrink-0">Loại dịch vụ</label>
                <Input value={apptForm.loaiDichVu} onChange={e => setApptForm(f => ({ ...f, loaiDichVu: e.target.value }))}
                  className="h-7 text-xs flex-1" placeholder="Tẩy trắng, trám răng, nhổ răng..." />
              </div>
              <div className="flex items-center gap-2">
                <label className="text-slate-500 w-20 shrink-0">Ghi chú</label>
                <Input value={apptForm.ghiChu} onChange={e => setApptForm(f => ({ ...f, ghiChu: e.target.value }))}
                  className="h-7 text-xs flex-1" />
              </div>
              {/* Toolbar */}
              <div className="flex items-center gap-1 border-t pt-2">
                <Button size="sm" variant="outline" className="h-7 text-xs gap-1" onClick={resetApptForm}>
                  <Plus className="h-3 w-3" /> Thêm
                </Button>
                <Button size="sm" variant="outline" className="h-7 text-xs gap-1" disabled={!selectedApptId} onClick={editSelectedAppointment}>
                  <Pencil className="h-3 w-3" /> Sửa
                </Button>
                <Button size="sm" className="h-7 text-xs gap-1 bg-[#1a4a8a]" onClick={saveAppointment}
                  disabled={!apptForm.ngay || !apptForm.gio || !apptForm.maNV || !patientInfo.maBN || createAppointment.isPending || updateAppointment.isPending}>
                  <Save className="h-3 w-3" /> {selectedApptId ? 'Cập nhật' : 'Lưu'}
                </Button>
                <Button size="sm" variant="outline" className="h-7 text-xs gap-1 text-red-500" disabled={!selectedApptId || deleteAppointment.isPending}
                  onClick={deleteSelectedAppointment}>
                  <Trash2 className="h-3 w-3" /> Xóa
                </Button>
                <Button size="sm" variant="ghost" className="h-7 text-xs gap-1" onClick={() => refetchAppointments()}>
                  <RefreshCw className="h-3 w-3" /> Refresh
                </Button>
                <Button size="sm" variant="ghost" className="h-7 text-xs gap-1 text-red-500" onClick={() => setShowAppointment(false)}><X className="h-3 w-3" /> Đóng lại</Button>
              </div>

              {/* Appointment list */}
              <div className="text-[10px] font-semibold text-slate-600">Lịch hẹn của bệnh nhân: {patientInfo.hoTen}</div>
              <div className="border rounded overflow-hidden">
                <table className="w-full text-xs">
                  <thead className="bg-slate-100 border-b"><tr>
                    <th className="px-3 py-1.5 text-left font-semibold text-slate-500">Ngày</th>
                    <th className="px-3 py-1.5 text-left font-semibold text-slate-500">Giờ</th>
                    <th className="px-3 py-1.5 text-left font-semibold text-slate-500">Bác sĩ</th>
                    <th className="px-3 py-1.5 text-left font-semibold text-slate-500">Loại dịch vụ</th>
                    <th className="px-3 py-1.5 text-left font-semibold text-slate-500">Trạng thái</th>
                    <th className="px-3 py-1.5 text-left font-semibold text-slate-500">Ghi chú</th>
                  </tr></thead>
                  <tbody>
                    {patientAppointments.length === 0 && (
                      <tr><td colSpan={6} className="text-center py-4 text-slate-300">Chưa có lịch hẹn</td></tr>
                    )}
                    {patientAppointments.map(a => {
                      const dt = new Date(a.ngayGio)
                      const status = APPT_STATUS_OPTIONS.find(s => s.value === a.trangThai)
                      return (
                        <tr key={a.maLH} onClick={() => setSelectedApptId(a.maLH)}
                          className={cn('border-b cursor-pointer', selectedApptId === a.maLH ? 'bg-blue-50' : 'hover:bg-slate-50')}>
                          <td className="px-3 py-1.5">{fmtDate(a.ngayGio)}</td>
                          <td className="px-3 py-1.5">{`${String(dt.getHours()).padStart(2, '0')}:${String(dt.getMinutes()).padStart(2, '0')}`}</td>
                          <td className="px-3 py-1.5">{a.nhanVien?.hoTen ?? a.maNV}</td>
                          <td className="px-3 py-1.5">{a.loaiDichVu ?? ''}</td>
                          <td className="px-3 py-1.5">{status?.label ?? a.trangThai}</td>
                          <td className="px-3 py-1.5 text-slate-400">{a.ghiChu ?? ''}</td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ══════════════════════════════════════════════════════════════════════
          DIALOG 7: Lab Order (Đặt xưởng)
      ══════════════════════════════════════════════════════════════════════ */}
      <CreateLabOrderDialog
        open={showLabOrder}
        onOpenChange={setShowLabOrder}
        initialMaBN={patientInfo.maBN || undefined}
        initialPatientName={patientInfo.hoTen || undefined}
        initialMaPK={currentMaPK || undefined}
      />

      {/* ══════════════════════════════════════════════════════════════════════
          DIALOG 8: Exam History (Nhật ký khám bệnh)
      ══════════════════════════════════════════════════════════════════════ */}
      {showExamHistory && (
        <div className="absolute inset-0 z-50 flex items-start justify-center overflow-y-auto py-4 bg-black/40">
          <div className="bg-white rounded shadow-2xl w-[760px] flex flex-col">
            <div className="bg-slate-300 px-4 py-1.5 rounded-t flex items-center justify-between">
              <span className="text-sm font-semibold text-slate-700">Nhật ký khám bệnh — {patientInfo.hoTen}</span>
              <button onClick={() => setShowExamHistory(false)}><X className="h-4 w-4 text-slate-500" /></button>
            </div>
            <div className="bg-[#1a4a8a] text-white text-center py-1.5 text-sm font-bold uppercase">Lịch Sử Khám Bệnh</div>
            <div className="p-3 text-xs max-h-[70vh] overflow-auto">
              {(!patientDetail || patientDetail.phieuKhams.length === 0) ? (
                <div className="text-center py-8 text-slate-400">Chưa có lịch sử khám bệnh</div>
              ) : (
                <table className="w-full text-xs">
                  <thead className="bg-slate-100 border-b sticky top-0"><tr>
                    <th className="px-3 py-1.5 text-left font-semibold text-slate-500">Ngày khám</th>
                    <th className="px-3 py-1.5 text-left font-semibold text-slate-500">Mã phiếu khám</th>
                    <th className="px-3 py-1.5 text-left font-semibold text-slate-500">Bác sĩ</th>
                    <th className="px-3 py-1.5 text-left font-semibold text-slate-500">Triệu chứng</th>
                    <th className="px-3 py-1.5 text-left font-semibold text-slate-500">Chẩn đoán</th>
                    <th className="px-3 py-1.5 text-left font-semibold text-slate-500">Ngày tái khám</th>
                  </tr></thead>
                  <tbody>
                    {patientDetail.phieuKhams.map(pk => (
                      <tr key={pk.maPK} onClick={() => selectExamHistory(pk)}
                        className="border-b cursor-pointer hover:bg-blue-50">
                        <td className="px-3 py-1.5 font-medium">{fmtDate(pk.ngayKham)}</td>
                        <td className="px-3 py-1.5 font-mono text-slate-500">{pk.maPK}</td>
                        <td className="px-3 py-1.5">{pk.nhanVien?.hoTen ?? ''}</td>
                        <td className="px-3 py-1.5 text-slate-600">{pk.trieuChung ?? ''}</td>
                        <td className="px-3 py-1.5 text-slate-600">{pk.chuanDoan ?? ''}</td>
                        <td className="px-3 py-1.5">{pk.ngayTaiKham ? fmtDate(pk.ngayTaiKham) : ''}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
