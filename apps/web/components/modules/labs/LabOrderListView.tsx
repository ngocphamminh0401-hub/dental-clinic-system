'use client'

import { useEffect, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { format } from 'date-fns'
import {
  FlaskConical,
  Plus,
  RefreshCw,
  Loader2,
  Search,
  CheckCircle2,
  X,
  ClipboardCheck,
} from 'lucide-react'
import type { WorkspaceTab } from '@/types'
import { labOrdersApi, appointmentsApi, inventoryApi } from '@/lib/api'
import { usePatientSearch, usePatientDetail } from '@/hooks/use-patients'
import {
  LAB_ORDER_STATUS_LABELS,
  LAB_ORDER_STATUS_COLORS,
  LAB_ORDER_NEXT_STATUS,
  type TrangThaiPhieuLabo,
  type LabOrderItem,
  type CreateLabOrderPayload,
  type UpdateLabOrderStatusPayload,
} from '@/types/lab-order'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { useToast } from '@/components/ui/use-toast'
import { cn } from '@/lib/utils'

const fmt = (n: number) =>
  new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(n)

const SHADE_OPTIONS = ['A1', 'A2', 'A3', 'A3.5', 'A4', 'B1', 'B2', 'B3', 'C1', 'C2', 'D2', 'D3']
const MATERIAL_OPTIONS = ['Zirconia', 'Cercon', 'Titan', 'Sứ kim loại', 'Sứ Veneer', 'Composite']
const RESTORATION_OPTIONS = [
  'Mão sứ Zirconia',
  'Mão sứ kim loại',
  'Hàm giả tháo lắp',
  'Hàm khung kim loại',
  'Máng chỉnh nha',
  'Inlay/Onlay',
  'Phục hình trên Implant',
]

const emptyForm = () => ({
  maBN: '',
  patientName: '',
  maPK: '',
  maNCC: '',
  maNV: '',
  loaiPhucHinh: '',
  viTriRang: '',
  chatLieu: '',
  mauSac: '',
  yeuCauKyThuat: '',
  ngayGui: new Date().toISOString().split('T')[0],
  ngayGiaoHen: '',
  chiPhiLabo: 0,
})

// ─── CreateLabOrderDialog ───────────────────────────────────────────────────────

export function CreateLabOrderDialog({
  open,
  onOpenChange,
  initialMaBN,
  initialPatientName,
  initialMaPK,
}: {
  open: boolean
  onOpenChange: (v: boolean) => void
  initialMaBN?: string
  initialPatientName?: string
  initialMaPK?: string
}) {
  const { toast } = useToast()
  const qc = useQueryClient()

  const [form, setForm] = useState(emptyForm())
  const [patientQuery, setPatientQuery] = useState('')

  const { data: searchResults = [], isLoading: searching } = usePatientSearch(patientQuery)
  const { data: patient } = usePatientDetail(form.maBN || null)

  const { data: doctors = [] } = useQuery({
    queryKey: ['doctors'],
    queryFn: () => appointmentsApi.listDoctors(),
  })

  const { data: labos = [] } = useQuery({
    queryKey: ['suppliers', 'Labo'],
    queryFn: () => inventoryApi.listSuppliers('Labo'),
  })

  useEffect(() => {
    if (!open) {
      setForm(emptyForm())
      setPatientQuery('')
    } else if (initialMaBN) {
      setForm({
        ...emptyForm(),
        maBN: initialMaBN,
        patientName: initialPatientName ?? '',
        maPK: initialMaPK ?? '',
      })
    }
  }, [open, initialMaBN, initialPatientName, initialMaPK])

  const createMutation = useMutation({
    mutationFn: (payload: CreateLabOrderPayload) => labOrdersApi.create(payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['lab-orders'] })
      toast({ title: 'Đã tạo phiếu đặt xưởng' })
      onOpenChange(false)
    },
    onError: (e: Error) => toast({ title: 'Lỗi', description: e.message }),
  })

  function selectPatient(maBN: string, hoTen: string) {
    setForm((f) => ({ ...f, maBN, patientName: hoTen, maPK: '' }))
    setPatientQuery('')
  }

  function clearPatient() {
    setForm((f) => ({ ...f, maBN: '', patientName: '', maPK: '' }))
  }

  function handlePhieuKhamChange(maPK: string) {
    const pk = patient?.phieuKhams.find((p) => p.maPK === maPK)
    setForm((f) => ({ ...f, maPK, maNV: pk?.maNV ?? f.maNV }))
  }

  function handleSubmit() {
    if (!form.maBN || !form.maPK) {
      toast({ title: 'Thiếu thông tin', description: 'Vui lòng chọn bệnh nhân và phiếu khám' })
      return
    }
    if (!form.maNCC || !form.maNV || !form.loaiPhucHinh.trim()) {
      toast({ title: 'Thiếu thông tin', description: 'Vui lòng chọn xưởng, bác sĩ và loại phục hình' })
      return
    }
    if (form.ngayGiaoHen && form.ngayGiaoHen <= form.ngayGui) {
      toast({ title: 'Lỗi', description: 'Ngày dự kiến giao hàng phải sau ngày gửi mẫu' })
      return
    }

    createMutation.mutate({
      maPK: form.maPK,
      maNCC: form.maNCC,
      maNV: form.maNV,
      loaiPhucHinh: form.loaiPhucHinh.trim(),
      viTriRang: form.viTriRang
        .split(/[,\s]+/)
        .map((s) => s.trim())
        .filter(Boolean),
      chatLieu: form.chatLieu || undefined,
      mauSac: form.mauSac || undefined,
      yeuCauKyThuat: form.yeuCauKyThuat || undefined,
      ngayGui: form.ngayGui,
      ngayGiaoHen: form.ngayGiaoHen || undefined,
      chiPhiLabo: form.chiPhiLabo,
    })
  }

  const showDropdown = patientQuery.trim().length > 0

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] flex flex-col p-0">
        <DialogHeader className="px-4 pt-4 pb-0 shrink-0">
          <DialogTitle className="flex items-center gap-2 text-base">
            <FlaskConical className="h-4 w-4 text-violet-600" />
            Tạo phiếu đặt xưởng (Lab Order)
          </DialogTitle>
        </DialogHeader>

        <ScrollArea className="flex-1 px-4">
          <div className="space-y-3 py-3">
            {/* Patient picker */}
            <div className="space-y-1">
              <Label className="text-xs">Bệnh nhân *</Label>
              {form.maBN ? (
                <div className="flex items-center gap-2 rounded-lg border border-green-200 bg-green-50 px-3 py-2">
                  <CheckCircle2 className="w-4 h-4 text-green-500 shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-semibold text-green-800 truncate">{form.patientName}</p>
                    <p className="text-[10px] text-green-600 font-mono">{form.maBN}</p>
                  </div>
                  <button type="button" onClick={clearPatient} className="text-green-400 hover:text-green-700">
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              ) : (
                <div className="space-y-1.5">
                  <div className="relative">
                    <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400 pointer-events-none" />
                    <Input
                      value={patientQuery}
                      onChange={(e) => setPatientQuery(e.target.value)}
                      placeholder="Tìm tên, SĐT hoặc mã bệnh nhân..."
                      className="pl-8 text-xs h-9"
                    />
                    {searching && (
                      <Loader2 className="absolute right-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400 animate-spin" />
                    )}
                  </div>
                  {showDropdown && (
                    <div className="rounded-lg border border-slate-200 bg-white shadow-lg overflow-hidden">
                      <ScrollArea className="max-h-40">
                        {searchResults.length === 0 && !searching && (
                          <div className="px-3 py-2.5 text-xs text-slate-400">Không tìm thấy bệnh nhân</div>
                        )}
                        {searchResults.map((p) => (
                          <button
                            type="button"
                            key={p.maBN}
                            onClick={() => selectPatient(p.maBN, p.hoTen)}
                            className="w-full px-3 py-2 text-left hover:bg-violet-50 border-b border-slate-50 last:border-0 transition-colors"
                          >
                            <div className="text-xs font-semibold text-slate-700">{p.hoTen}</div>
                            <div className="text-[10px] text-slate-400 font-mono">
                              {p.maBN} · {p.soDienThoai ?? 'Chưa có SĐT'}
                            </div>
                          </button>
                        ))}
                      </ScrollArea>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Phiếu khám picker */}
            {form.maBN && (
              <div className="space-y-1">
                <Label className="text-xs">Phiếu khám liên quan *</Label>
                {patient && patient.phieuKhams.length === 0 ? (
                  <p className="text-[11px] text-amber-600">
                    Bệnh nhân chưa có phiếu khám nào. Vui lòng tạo phiếu khám trước khi đặt xưởng.
                  </p>
                ) : (
                  <Select value={form.maPK} onValueChange={handlePhieuKhamChange}>
                    <SelectTrigger className="h-8 text-xs">
                      <SelectValue placeholder="Chọn phiếu khám" />
                    </SelectTrigger>
                    <SelectContent>
                      {patient?.phieuKhams.map((pk) => (
                        <SelectItem key={pk.maPK} value={pk.maPK} className="text-xs">
                          {format(new Date(pk.ngayKham), 'dd/MM/yyyy')} —{' '}
                          {pk.chuanDoan || pk.trieuChung || 'Khám tổng quát'}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              </div>
            )}

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label className="text-xs">Xưởng chế tác (Labo) *</Label>
                <Select value={form.maNCC} onValueChange={(v) => setForm((f) => ({ ...f, maNCC: v }))}>
                  <SelectTrigger className="h-8 text-xs">
                    <SelectValue placeholder="Chọn xưởng" />
                  </SelectTrigger>
                  <SelectContent>
                    {labos.map((l) => (
                      <SelectItem key={l.maNCC} value={l.maNCC} className="text-xs">
                        {l.tenNCC}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1">
                <Label className="text-xs">Bác sĩ chỉ định *</Label>
                <Select value={form.maNV} onValueChange={(v) => setForm((f) => ({ ...f, maNV: v }))}>
                  <SelectTrigger className="h-8 text-xs">
                    <SelectValue placeholder="Chọn bác sĩ" />
                  </SelectTrigger>
                  <SelectContent>
                    {doctors.map((d) => (
                      <SelectItem key={d.maNV} value={d.maNV} className="text-xs">
                        {d.hoTen}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label className="text-xs">Loại phục hình *</Label>
                <Input
                  list="loai-phuc-hinh-options"
                  value={form.loaiPhucHinh}
                  onChange={(e) => setForm((f) => ({ ...f, loaiPhucHinh: e.target.value }))}
                  placeholder="VD: Mão sứ Zirconia"
                  className="h-8 text-xs"
                />
                <datalist id="loai-phuc-hinh-options">
                  {RESTORATION_OPTIONS.map((o) => (
                    <option key={o} value={o} />
                  ))}
                </datalist>
              </div>
              <div className="space-y-1">
                <Label className="text-xs">Vị trí răng</Label>
                <Input
                  value={form.viTriRang}
                  onChange={(e) => setForm((f) => ({ ...f, viTriRang: e.target.value }))}
                  placeholder="VD: 16, 17, 25"
                  className="h-8 text-xs"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label className="text-xs">Chất liệu</Label>
                <Input
                  list="chat-lieu-options"
                  value={form.chatLieu}
                  onChange={(e) => setForm((f) => ({ ...f, chatLieu: e.target.value }))}
                  placeholder="VD: Zirconia, Titan..."
                  className="h-8 text-xs"
                />
                <datalist id="chat-lieu-options">
                  {MATERIAL_OPTIONS.map((o) => (
                    <option key={o} value={o} />
                  ))}
                </datalist>
              </div>
              <div className="space-y-1">
                <Label className="text-xs">Màu răng (Shade)</Label>
                <Input
                  list="mau-sac-options"
                  value={form.mauSac}
                  onChange={(e) => setForm((f) => ({ ...f, mauSac: e.target.value }))}
                  placeholder="VD: A1, A2, B1..."
                  className="h-8 text-xs"
                />
                <datalist id="mau-sac-options">
                  {SHADE_OPTIONS.map((o) => (
                    <option key={o} value={o} />
                  ))}
                </datalist>
              </div>
            </div>

            <div className="space-y-1">
              <Label className="text-xs">Yêu cầu kỹ thuật</Label>
              <Textarea
                value={form.yeuCauKyThuat}
                onChange={(e) => setForm((f) => ({ ...f, yeuCauKyThuat: e.target.value }))}
                className="text-xs"
                rows={2}
                placeholder="Ghi chú kỹ thuật chi tiết từ bác sĩ..."
              />
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div className="space-y-1">
                <Label className="text-xs">Ngày gửi mẫu *</Label>
                <Input
                  type="date"
                  value={form.ngayGui}
                  onChange={(e) => setForm((f) => ({ ...f, ngayGui: e.target.value }))}
                  className="h-8 text-xs"
                />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">Ngày dự kiến nhận</Label>
                <Input
                  type="date"
                  value={form.ngayGiaoHen}
                  onChange={(e) => setForm((f) => ({ ...f, ngayGiaoHen: e.target.value }))}
                  className="h-8 text-xs"
                />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">Chi phí labo (VNĐ)</Label>
                <Input
                  type="number"
                  min={0}
                  value={form.chiPhiLabo}
                  onChange={(e) => setForm((f) => ({ ...f, chiPhiLabo: Number(e.target.value) }))}
                  className="h-8 text-xs"
                />
              </div>
            </div>
          </div>
        </ScrollArea>

        <DialogFooter className="px-4 pb-4">
          <Button variant="outline" size="sm" onClick={() => onOpenChange(false)}>
            Hủy
          </Button>
          <Button
            size="sm"
            className="bg-violet-600 hover:bg-violet-700"
            onClick={handleSubmit}
            disabled={createMutation.isPending}
          >
            {createMutation.isPending && <Loader2 className="h-3 w-3 mr-1 animate-spin" />}
            Tạo phiếu
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

// ─── StatusUpdateDialog ──────────────────────────────────────────────────────────

function StatusUpdateDialog({
  order,
  onOpenChange,
}: {
  order: LabOrderItem | null
  onOpenChange: (v: boolean) => void
}) {
  const { toast } = useToast()
  const qc = useQueryClient()
  const [trangThai, setTrangThai] = useState<TrangThaiPhieuLabo | ''>('')
  const [ketQua, setKetQua] = useState('')
  const [maBaoHanh, setMaBaoHanh] = useState('')
  const [ngayNhanThuc, setNgayNhanThuc] = useState('')

  useEffect(() => {
    if (order) {
      setTrangThai('')
      setKetQua(order.ketQua ?? '')
      setMaBaoHanh(order.maBaoHanh ?? '')
      setNgayNhanThuc(
        order.ngayNhanThuc ? order.ngayNhanThuc.split('T')[0] : new Date().toISOString().split('T')[0],
      )
    }
  }, [order])

  const updateMutation = useMutation({
    mutationFn: (payload: UpdateLabOrderStatusPayload) => labOrdersApi.updateStatus(order!.maPL, payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['lab-orders'] })
      toast({ title: 'Đã cập nhật trạng thái' })
      onOpenChange(false)
    },
    onError: (e: Error) => toast({ title: 'Lỗi', description: e.message }),
  })

  if (!order) return null
  const allowed = LAB_ORDER_NEXT_STATUS[order.trangThai]

  function handleSubmit() {
    if (!trangThai) return
    updateMutation.mutate({
      trangThai,
      ketQua: trangThai === 'RECEIVED' ? ketQua || undefined : undefined,
      maBaoHanh: trangThai === 'COMPLETED' ? maBaoHanh || undefined : undefined,
      ngayNhanThuc: trangThai === 'RECEIVED' ? ngayNhanThuc || undefined : undefined,
    })
  }

  return (
    <Dialog open={!!order} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-base">
            <ClipboardCheck className="h-4 w-4 text-violet-600" />
            Cập nhật trạng thái — {order.maPL}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-3 py-1">
          <div className="flex items-center gap-2 text-xs text-slate-500">
            Trạng thái hiện tại:
            <Badge variant="outline" className={cn('text-[10px]', LAB_ORDER_STATUS_COLORS[order.trangThai])}>
              {LAB_ORDER_STATUS_LABELS[order.trangThai]}
            </Badge>
          </div>

          {allowed.length === 0 ? (
            <p className="text-xs text-slate-400">Phiếu đã ở trạng thái cuối, không thể chuyển tiếp.</p>
          ) : (
            <>
              <div className="space-y-1">
                <Label className="text-xs">Chuyển sang trạng thái</Label>
                <Select value={trangThai} onValueChange={(v) => setTrangThai(v as TrangThaiPhieuLabo)}>
                  <SelectTrigger className="h-8 text-xs">
                    <SelectValue placeholder="Chọn trạng thái mới" />
                  </SelectTrigger>
                  <SelectContent>
                    {allowed.map((s) => (
                      <SelectItem key={s} value={s} className="text-xs">
                        {LAB_ORDER_STATUS_LABELS[s]}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {trangThai === 'RECEIVED' && (
                <>
                  <div className="space-y-1">
                    <Label className="text-xs">Ngày nhận thực tế</Label>
                    <Input
                      type="date"
                      value={ngayNhanThuc}
                      onChange={(e) => setNgayNhanThuc(e.target.value)}
                      className="h-8 text-xs"
                    />
                  </div>
                  <div className="space-y-1">
                    <Label className="text-xs">Kết quả nhận từ xưởng</Label>
                    <Textarea
                      value={ketQua}
                      onChange={(e) => setKetQua(e.target.value)}
                      className="text-xs"
                      rows={2}
                      placeholder="Ghi chú tình trạng mẫu nhận về..."
                    />
                  </div>
                </>
              )}

              {trangThai === 'COMPLETED' && (
                <div className="space-y-1">
                  <Label className="text-xs">Mã thẻ bảo hành</Label>
                  <Input
                    value={maBaoHanh}
                    onChange={(e) => setMaBaoHanh(e.target.value)}
                    className="h-8 text-xs"
                    placeholder="VD: BH-2026-0001"
                  />
                </div>
              )}
            </>
          )}
        </div>

        <DialogFooter>
          <Button variant="outline" size="sm" onClick={() => onOpenChange(false)}>
            Đóng
          </Button>
          {allowed.length > 0 && (
            <Button
              size="sm"
              className="bg-violet-600 hover:bg-violet-700"
              onClick={handleSubmit}
              disabled={!trangThai || updateMutation.isPending}
            >
              {updateMutation.isPending && <Loader2 className="h-3 w-3 mr-1 animate-spin" />}
              Cập nhật
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

// ─── LabOrderListView ────────────────────────────────────────────────────────────

export function LabOrderListView(_props: { tab: WorkspaceTab }) {
  const [filterStatus, setFilterStatus] = useState('all')
  const [filterDoctor, setFilterDoctor] = useState('all')
  const [filterDate, setFilterDate] = useState('')
  const [appliedFilter, setAppliedFilter] = useState({ trangThai: 'all', maNV: 'all', ngayGiaoHen: '' })

  const [showCreate, setShowCreate] = useState(false)
  const [statusOrder, setStatusOrder] = useState<LabOrderItem | null>(null)

  const { data: doctors = [] } = useQuery({
    queryKey: ['doctors'],
    queryFn: () => appointmentsApi.listDoctors(),
  })

  const { data, isLoading, refetch } = useQuery({
    queryKey: ['lab-orders', appliedFilter],
    queryFn: () =>
      labOrdersApi.list({
        trangThai: appliedFilter.trangThai === 'all' ? undefined : (appliedFilter.trangThai as TrangThaiPhieuLabo),
        maNV: appliedFilter.maNV === 'all' ? undefined : appliedFilter.maNV,
        ngayGiaoHen: appliedFilter.ngayGiaoHen || undefined,
        limit: 50,
      }),
  })

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="bg-white border-b px-3 py-2 flex items-end gap-2 flex-wrap">
        <div className="space-y-0.5">
          <Label className="text-[10px] text-slate-500">Trạng thái</Label>
          <Select value={filterStatus} onValueChange={setFilterStatus}>
            <SelectTrigger className="h-7 text-xs w-40">
              <SelectValue placeholder="Tất cả" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all" className="text-xs">Tất cả</SelectItem>
              {Object.entries(LAB_ORDER_STATUS_LABELS).map(([k, label]) => (
                <SelectItem key={k} value={k} className="text-xs">{label}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-0.5">
          <Label className="text-[10px] text-slate-500">Bác sĩ</Label>
          <Select value={filterDoctor} onValueChange={setFilterDoctor}>
            <SelectTrigger className="h-7 text-xs w-40">
              <SelectValue placeholder="Tất cả" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all" className="text-xs">Tất cả</SelectItem>
              {doctors.map((d) => (
                <SelectItem key={d.maNV} value={d.maNV} className="text-xs">{d.hoTen}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-0.5">
          <Label className="text-[10px] text-slate-500">Ngày dự kiến nhận</Label>
          <Input
            type="date"
            value={filterDate}
            onChange={(e) => setFilterDate(e.target.value)}
            className="h-7 text-xs w-36"
          />
        </div>
        <Button
          size="sm"
          className="h-7 text-xs"
          onClick={() => setAppliedFilter({ trangThai: filterStatus, maNV: filterDoctor, ngayGiaoHen: filterDate })}
        >
          Lọc
        </Button>
        <Button size="sm" variant="outline" className="h-7 text-xs" onClick={() => refetch()}>
          <RefreshCw className="h-3 w-3" />
        </Button>

        <Button
          size="sm"
          className="ml-auto h-7 text-xs bg-violet-600 hover:bg-violet-700"
          onClick={() => setShowCreate(true)}
        >
          <Plus className="h-3.5 w-3.5 mr-1" />
          Tạo phiếu đặt xưởng
        </Button>
      </div>

      {/* Table */}
      <div className="flex-1 overflow-auto">
        {isLoading ? (
          <div className="h-full flex items-center justify-center text-slate-400">
            <Loader2 className="h-5 w-5 animate-spin mr-2" />
            <span className="text-sm">Đang tải...</span>
          </div>
        ) : !data?.items.length ? (
          <div className="h-full flex flex-col items-center justify-center text-slate-400 gap-2">
            <FlaskConical className="h-10 w-10 opacity-20" />
            <p className="text-sm">Chưa có phiếu đặt xưởng nào</p>
            <Button size="sm" variant="outline" className="text-xs mt-1" onClick={() => setShowCreate(true)}>
              Tạo phiếu mới
            </Button>
          </div>
        ) : (
          <table className="w-full text-xs">
            <thead className="sticky top-0 bg-slate-100 border-b z-10">
              <tr>
                <th className="text-left px-4 py-2.5 font-semibold text-slate-600">Mã phiếu</th>
                <th className="text-left px-3 py-2.5 font-semibold text-slate-600">Bệnh nhân</th>
                <th className="text-left px-3 py-2.5 font-semibold text-slate-600">Phục hình</th>
                <th className="text-left px-3 py-2.5 font-semibold text-slate-600">Vật liệu / Màu</th>
                <th className="text-left px-3 py-2.5 font-semibold text-slate-600">Xưởng</th>
                <th className="text-left px-3 py-2.5 font-semibold text-slate-600">Bác sĩ</th>
                <th className="text-center px-3 py-2.5 font-semibold text-slate-600">Ngày gửi → Hẹn trả</th>
                <th className="text-right px-3 py-2.5 font-semibold text-slate-600">Chi phí</th>
                <th className="text-center px-3 py-2.5 font-semibold text-slate-600">Trạng thái</th>
                <th className="px-3 py-2.5" />
              </tr>
            </thead>
            <tbody>
              {data.items.map((o) => (
                <tr key={o.maPL} className="border-b hover:bg-slate-50 transition-colors">
                  <td className="px-4 py-2.5 font-mono text-slate-600">{o.maPL}</td>
                  <td className="px-3 py-2.5">
                    <p className="font-medium text-slate-800">{o.phieuKham.benhNhan.hoTen}</p>
                    <p className="text-slate-400">{o.phieuKham.benhNhan.maBN}</p>
                  </td>
                  <td className="px-3 py-2.5">
                    <p className="text-slate-700">{o.loaiPhucHinh}</p>
                    <p className="text-slate-400">{o.viTriRang.length ? `Răng ${o.viTriRang.join(', ')}` : '—'}</p>
                  </td>
                  <td className="px-3 py-2.5 text-slate-500">
                    {[o.chatLieu, o.mauSac].filter(Boolean).join(' · ') || '—'}
                  </td>
                  <td className="px-3 py-2.5 text-slate-600">{o.nhaCungCap.tenNCC}</td>
                  <td className="px-3 py-2.5 text-slate-600">{o.nhanVien.hoTen}</td>
                  <td className="px-3 py-2.5 text-center text-slate-500">
                    {format(new Date(o.ngayGui), 'dd/MM/yyyy')}
                    {' → '}
                    {o.ngayGiaoHen ? format(new Date(o.ngayGiaoHen), 'dd/MM/yyyy') : '—'}
                  </td>
                  <td className="px-3 py-2.5 text-right font-medium text-slate-700">{fmt(o.chiPhiLabo)}</td>
                  <td className="px-3 py-2.5 text-center">
                    <Badge variant="outline" className={cn('text-[10px]', LAB_ORDER_STATUS_COLORS[o.trangThai])}>
                      {LAB_ORDER_STATUS_LABELS[o.trangThai]}
                    </Badge>
                  </td>
                  <td className="px-3 py-2.5 text-center">
                    <Button
                      size="sm"
                      variant="ghost"
                      className="h-6 text-[11px] px-2 text-violet-600 hover:bg-violet-50"
                      onClick={() => setStatusOrder(o)}
                    >
                      Cập nhật
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Footer */}
      {data && (
        <div className="border-t bg-white px-4 py-2 flex items-center justify-between text-xs text-slate-500">
          <span>{data.total} phiếu đặt xưởng</span>
        </div>
      )}

      <CreateLabOrderDialog open={showCreate} onOpenChange={setShowCreate} />
      <StatusUpdateDialog order={statusOrder} onOpenChange={(v) => !v && setStatusOrder(null)} />
    </div>
  )
}
