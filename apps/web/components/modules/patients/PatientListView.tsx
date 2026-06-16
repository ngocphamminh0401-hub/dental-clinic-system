'use client'

import { useState, useCallback } from 'react'
import { Plus, Pencil, Trash2, X, Save, Search, Loader2, Users, RefreshCw } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { cn } from '@/lib/utils'
import { usePatientSearch, useCreatePatient } from '@/hooks/use-patients'
import { useWorkspaceStore } from '@/store/workspace.store'
import type { WorkspaceTab } from '@/types'
import type { PatientListItem, CreatePatientPayload } from '@/types/patient'

// ─── Helpers ──────────────────────────────────────────────────────────────────

function calcAge(ngaySinh: string | null): number | string {
  if (!ngaySinh) return ''
  const today = new Date()
  const dob = new Date(ngaySinh)
  const age = today.getFullYear() - dob.getFullYear()
  const m = today.getMonth() - dob.getMonth()
  return m < 0 || (m === 0 && today.getDate() < dob.getDate()) ? age - 1 : age
}

function fmtDate(iso: string | null): string {
  if (!iso) return ''
  const d = new Date(iso)
  return `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}/${d.getFullYear()}`
}

// ─── Medical history conditions ───────────────────────────────────────────────

const TIEN_SU_BENH = [
  'Chảy máu lâu', 'Dị ứng thuốc', 'Thấp khớp', 'Huyết áp', 'Tim mạch',
  'Tiểu đường', 'Dạ dày', 'Phổi', 'Truyền nhiễm', 'Thai sản',
]

// ─── Add patient form type ────────────────────────────────────────────────────

type PatientForm = {
  hoTen: string; ngaySinh: string; gioiTinh: 'Nam' | 'Nu'; dienThoai: string
  diaChi: string; email: string; nguonKhachHang: string; lyDoKham: string
  soHoSoCu: string; ghiChu: string; baoTinCho: string
  tienSuBenh: Record<string, boolean>
}

const EMPTY_FORM: PatientForm = {
  hoTen: '', ngaySinh: '', gioiTinh: 'Nam', dienThoai: '', diaChi: '', email: '',
  nguonKhachHang: '', lyDoKham: '', soHoSoCu: '', ghiChu: '', baoTinCho: '',
  tienSuBenh: {},
}

// ─── PatientListView ──────────────────────────────────────────────────────────

export function PatientListView({ tab: _tab }: { tab: WorkspaceTab }) {
  const [searchText, setSearchText] = useState('')
  const [selected, setSelected] = useState<string | null>(null)
  const [showAddDialog, setShowAddDialog] = useState(false)
  const [form, setForm] = useState<PatientForm>(EMPTY_FORM)
  const [filterNgay, setFilterNgay] = useState(new Date().toISOString().split('T')[0])
  const [filterKham, setFilterKham] = useState<'chua' | 'da'>('chua')

  const { data: patients = [], isLoading, refetch } = usePatientSearch(searchText)
  const createPatient = useCreatePatient()
  const { openTab } = useWorkspaceStore()

  const openTreatment = useCallback((p: PatientListItem) => {
    openTab({
      title: p.hoTen.toUpperCase(),
      moduleId: 'patients',
      componentKey: 'treatment-record',
      closeable: true,
      params: { maBN: p.maBN, hoTen: p.hoTen, ngaySinh: p.ngaySinh, gioiTinh: p.gioiTinh, soDienThoai: p.soDienThoai, diaChi: p.diaChi },
    })
  }, [openTab])

  const setF = <K extends keyof PatientForm>(k: K, v: PatientForm[K]) => setForm(f => ({ ...f, [k]: v }))

  const handleAdd = async () => {
    if (!form.hoTen.trim()) return
    const diseases = TIEN_SU_BENH.filter(t => form.tienSuBenh[t])
    const payload: CreatePatientPayload = {
      hoTen: form.hoTen.trim(),
      ngaySinh: form.ngaySinh || '',
      gioiTinh: form.gioiTinh as 'Nam' | 'Nu' | 'Khac',
      soDienThoai: form.dienThoai,
      email: form.email,
      diaChi: form.diaChi,
      ngheNghiep: form.lyDoKham,
      nguoiLienHe: form.baoTinCho,
      sdtNguoiLienHe: '',
      nguonKhachHang: form.nguonKhachHang,
      ...(diseases.length > 0 ? { tienSuBenh: { loaiBenh: diseases.join(', ') } } : {}),
    }
    await createPatient.mutateAsync(payload)
    setShowAddDialog(false)
    setForm(EMPTY_FORM)
  }

  return (
    <div className="h-full flex flex-col relative bg-white">
      {/* Blue header */}
      <div className="bg-[#1a4a8a] text-white text-center py-2 text-base font-bold uppercase tracking-wide shrink-0">
        Hồ Sơ Bệnh Nhân
      </div>

      {/* Toolbar */}
      <div className="bg-white border-b px-3 py-1.5 flex items-center gap-1 shrink-0">
        <Button size="sm" variant="outline" className="h-7 gap-1 text-xs text-green-700 border-green-300 hover:bg-green-50" onClick={() => setShowAddDialog(true)}>
          <Plus className="h-3.5 w-3.5" /> Thêm
        </Button>
        <Button size="sm" variant="outline" className="h-7 gap-1 text-xs" disabled={!selected}>
          <Pencil className="h-3.5 w-3.5" /> Sửa
        </Button>
        <Button size="sm" variant="outline" className="h-7 gap-1 text-xs text-red-600 hover:text-red-700" disabled={!selected}>
          <Trash2 className="h-3.5 w-3.5" /> Xóa
        </Button>
        <div className="h-5 w-px bg-slate-200 mx-0.5" />
        <Button size="sm" variant="ghost" className="h-7 gap-1 text-xs text-red-500" onClick={() => {}}>
          <X className="h-3.5 w-3.5" /> Đóng lại
        </Button>
      </div>

      {/* Filter bar */}
      <div className="bg-slate-50 border-b px-3 py-1.5 flex items-center gap-2 flex-wrap text-xs shrink-0">
        <label className="flex items-center gap-1 cursor-pointer">
          <input type="radio" name="kham" checked={filterKham === 'chua'} onChange={() => setFilterKham('chua')} className="accent-blue-600" />
          <span>Chưa khám</span>
        </label>
        <label className="flex items-center gap-1 cursor-pointer">
          <input type="radio" name="kham" checked={filterKham === 'da'} onChange={() => setFilterKham('da')} className="accent-blue-600" />
          <span>Đã khám</span>
        </label>
        <span className="text-slate-500 ml-1">Chọn ngày</span>
        <input type="date" value={filterNgay} onChange={e => setFilterNgay(e.target.value)} className="h-6 px-1.5 text-xs border border-slate-200 rounded" />
        <span className="text-slate-500">Họ tên</span>
        <Input value={searchText} onChange={e => setSearchText(e.target.value)} placeholder="Tìm tên..." className="h-6 text-xs w-36" />
        <Button size="sm" className="h-6 px-2 bg-[#1a4a8a] hover:bg-[#153a70] text-xs gap-1" onClick={() => refetch()}>
          <Search className="h-3 w-3" /> Tìm kiếm
        </Button>
        <Button size="sm" variant="ghost" className="h-6 px-2 text-xs" onClick={() => refetch()}>
          <RefreshCw className="h-3 w-3" />
        </Button>
        <span className="ml-auto text-slate-400">{isLoading ? 'Đang tìm...' : `${patients.length} bệnh nhân`}</span>
      </div>

      {/* Table */}
      <div className="flex-1 overflow-auto">
        {isLoading ? (
          <div className="flex items-center justify-center h-32 gap-2 text-slate-400">
            <Loader2 className="w-4 h-4 animate-spin" />
            <span className="text-sm">Đang tải...</span>
          </div>
        ) : patients.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-40 gap-2 text-slate-400">
            <Users className="w-8 h-8 opacity-20" />
            <p className="text-sm">{searchText ? 'Không tìm thấy kết quả' : 'Chưa có bệnh nhân'}</p>
          </div>
        ) : (
          <table className="w-full text-xs">
            <thead className="sticky top-0 bg-slate-100 border-b z-10">
              <tr>
                <th className="text-center px-3 py-2.5 font-semibold text-slate-600 w-8">#</th>
                <th className="text-left px-3 py-2.5 font-semibold text-slate-600 w-28">Số hồ sơ</th>
                <th className="text-left px-3 py-2.5 font-semibold text-slate-600">Họ tên</th>
                <th className="text-center px-3 py-2.5 font-semibold text-slate-600 w-14">Tuổi</th>
                <th className="text-center px-3 py-2.5 font-semibold text-slate-600 w-20">Giới tính</th>
                <th className="text-left px-3 py-2.5 font-semibold text-slate-600 w-28">Điện thoại</th>
                <th className="text-left px-3 py-2.5 font-semibold text-slate-600">Địa chỉ</th>
                <th className="text-left px-3 py-2.5 font-semibold text-slate-600 w-32">Ghi chú thêm</th>
                <th className="text-center px-3 py-2.5 font-semibold text-slate-600 w-24">Ngày nhập</th>
                <th className="text-left px-3 py-2.5 font-semibold text-slate-600 w-32">Lý do khám</th>
                <th className="text-center px-3 py-2.5 font-semibold text-slate-600 w-24">Đến khám lại</th>
              </tr>
            </thead>
            <tbody>
              {patients.map((p, i) => (
                <tr
                  key={p.maBN}
                  onClick={() => setSelected(p.maBN)}
                  onDoubleClick={() => openTreatment(p)}
                  className={cn('border-b cursor-pointer transition-colors', selected === p.maBN ? 'bg-blue-50' : 'hover:bg-slate-50')}
                >
                  <td className="px-3 py-2 text-center text-slate-400 font-mono">▶ {i + 1}</td>
                  <td className="px-3 py-2 text-slate-600 font-mono">{p.maBN}</td>
                  <td className="px-3 py-2">
                    <button
                      onClick={e => { e.stopPropagation(); openTreatment(p) }}
                      className="font-medium text-blue-700 hover:underline text-left"
                    >
                      {p.hoTen.toUpperCase()}
                    </button>
                  </td>
                  <td className="px-3 py-2 text-center text-slate-600">{calcAge(p.ngaySinh)}</td>
                  <td className="px-3 py-2 text-center text-slate-600">{p.gioiTinh === 'Nu' ? 'Nữ' : p.gioiTinh === 'Nam' ? 'Nam' : 'Khác'}</td>
                  <td className="px-3 py-2 text-slate-600 font-mono">{p.soDienThoai ?? ''}</td>
                  <td className="px-3 py-2 text-slate-500 truncate max-w-[200px]">{p.diaChi ?? ''}</td>
                  <td className="px-3 py-2 text-slate-400"></td>
                  <td className="px-3 py-2 text-center text-slate-500">{fmtDate(p.ngayTao)}</td>
                  <td className="px-3 py-2 text-slate-400"></td>
                  <td className="px-3 py-2 text-center">
                    <input type="checkbox" readOnly className="accent-blue-600" />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* ── Add patient dialog ────────────────────────────────────────────── */}
      {showAddDialog && (
        <div className="absolute inset-0 z-50 flex items-start justify-center overflow-y-auto py-4 bg-black/40">
          <div className="bg-white rounded shadow-2xl w-[580px] max-h-[90vh] flex flex-col">
            {/* Dialog title bar */}
            <div className="bg-slate-300 px-4 py-1.5 flex items-center justify-between rounded-t border-b">
              <span className="text-sm font-semibold text-slate-700">Hồ Sơ Bệnh Nhân</span>
              <button onClick={() => setShowAddDialog(false)} className="text-slate-500 hover:text-slate-800">
                <X className="h-4 w-4" />
              </button>
            </div>
            {/* Blue sub-header */}
            <div className="bg-[#1a4a8a] text-white text-center py-2 text-sm font-bold uppercase">
              Hồ Sơ Bệnh Nhân
            </div>

            <div className="overflow-auto p-4 flex flex-col gap-3">
              {/* Row 1: Họ tên + Tuổi + Ngày sinh + Giới tính */}
              <div className="flex items-center gap-2">
                <label className="text-xs font-semibold text-slate-600 w-20 shrink-0">Họ và tên</label>
                <Input value={form.hoTen} onChange={e => setF('hoTen', e.target.value)} className="h-7 text-xs flex-1" placeholder="Họ và tên" />
                <label className="text-xs font-semibold text-slate-600 w-8 shrink-0 text-right">Tuổi</label>
                <Input value={form.ngaySinh ? String(calcAge(form.ngaySinh)) : '0'} readOnly className="h-7 text-xs w-10 text-center bg-slate-50" />
                <label className="text-xs font-semibold text-slate-600 w-16 shrink-0 text-right">Ngày sinh</label>
                <input type="date" value={form.ngaySinh} onChange={e => setF('ngaySinh', e.target.value)} className="h-7 px-2 text-xs border border-slate-200 rounded w-32" />
                <label className="text-xs font-semibold text-slate-600 w-16 shrink-0 text-right">Giới tính</label>
                <select value={form.gioiTinh} onChange={e => setF('gioiTinh', e.target.value as 'Nam' | 'Nu')} className="h-7 px-1 text-xs border border-slate-200 rounded w-16">
                  <option value="Nam">Nam</option>
                  <option value="Nu">Nữ</option>
                </select>
              </div>

              {/* Row 2: Điện thoại + Địa chỉ */}
              <div className="flex items-center gap-2">
                <label className="text-xs font-semibold text-slate-600 w-20 shrink-0">Điện thoại</label>
                <Input value={form.dienThoai} onChange={e => setF('dienThoai', e.target.value)} className="h-7 text-xs w-36" />
                <label className="text-xs font-semibold text-slate-600 w-16 shrink-0 text-right">Địa chỉ</label>
                <Input value={form.diaChi} onChange={e => setF('diaChi', e.target.value)} className="h-7 text-xs flex-1" />
              </div>

              {/* Row 3: Email + Biết NK nhờ */}
              <div className="flex items-center gap-2">
                <label className="text-xs font-semibold text-slate-600 w-20 shrink-0">Email</label>
                <Input type="email" value={form.email} onChange={e => setF('email', e.target.value)} className="h-7 text-xs w-48" />
                <label className="text-xs font-semibold text-slate-600 w-20 shrink-0 text-right">Biết NK nhờ</label>
                <select value={form.nguonKhachHang} onChange={e => setF('nguonKhachHang', e.target.value)} className="h-7 px-1 text-xs border border-slate-200 rounded flex-1">
                  <option value=""></option>
                  <option value="Bạn bè giới thiệu">Bạn bè giới thiệu</option>
                  <option value="Internet">Internet</option>
                  <option value="Facebook">Facebook</option>
                  <option value="Khách cũ">Khách cũ</option>
                </select>
              </div>

              {/* Row 4: Lý do khám + Thuộc nhóm */}
              <div className="flex items-center gap-2">
                <label className="text-xs font-semibold text-slate-600 w-20 shrink-0">Lý do khám</label>
                <Input value={form.lyDoKham} onChange={e => setF('lyDoKham', e.target.value)} className="h-7 text-xs flex-1" />
                <label className="text-xs font-semibold text-slate-600 w-20 shrink-0 text-right">Thuộc nhóm</label>
                <select className="h-7 px-1 text-xs border border-slate-200 rounded flex-1">
                  <option value=""></option>
                </select>
              </div>

              {/* Row 5: Số hồ sơ cũ + Ghi chú */}
              <div className="flex items-center gap-2">
                <label className="text-xs font-semibold text-slate-600 w-20 shrink-0">Số hồ sơ cũ</label>
                <Input value={form.soHoSoCu} onChange={e => setF('soHoSoCu', e.target.value)} className="h-7 text-xs w-28" />
                <label className="text-xs font-semibold text-slate-600 w-16 shrink-0 text-right">Ghi chú</label>
                <Input value={form.ghiChu} onChange={e => setF('ghiChu', e.target.value)} className="h-7 text-xs flex-1" />
              </div>

              {/* Row 6: Báo tin cho ai */}
              <div className="flex flex-col gap-1">
                <label className="text-xs text-slate-500">Trong trường hợp cần thiết thì báo tin cho ai?</label>
                <textarea
                  value={form.baoTinCho}
                  onChange={e => setF('baoTinCho', e.target.value)}
                  rows={2}
                  className="text-xs border border-slate-200 rounded px-2 py-1.5 resize-none focus:outline-none focus:ring-1 focus:ring-blue-500"
                />
              </div>

              {/* Tiền sử bệnh */}
              <div className="border border-slate-200 rounded p-2">
                <div className="text-xs font-semibold text-slate-600 mb-2">Tiền sử bệnh</div>
                <div className="grid grid-cols-5 gap-1.5">
                  {TIEN_SU_BENH.map(t => (
                    <label key={t} className="flex items-center gap-1 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={!!form.tienSuBenh[t]}
                        onChange={e => setF('tienSuBenh', { ...form.tienSuBenh, [t]: e.target.checked })}
                        className="accent-blue-600 h-3 w-3"
                      />
                      <span className="text-[10px] text-slate-700">{t}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Bottom: Ngày nhập + Số hồ sơ + Số thẻ */}
              <div className="flex items-center gap-3 pt-1">
                <div className="flex items-center gap-1">
                  <label className="text-xs font-semibold text-slate-600 w-16 shrink-0">Ngày nhập</label>
                  <input type="date" defaultValue={new Date().toISOString().split('T')[0]} className="h-7 px-2 text-xs border border-slate-200 rounded w-32" />
                </div>
                <div className="flex items-center gap-1">
                  <label className="text-xs font-semibold text-slate-600 shrink-0">Số hồ sơ</label>
                  <Input readOnly value="(tự động)" className="h-7 text-xs w-20 bg-slate-50 text-slate-400" />
                </div>
                <div className="flex items-center gap-1 flex-1">
                  <label className="text-xs font-semibold text-slate-600 shrink-0">Số thẻ</label>
                  <Input className="h-7 text-xs flex-1" />
                </div>
              </div>
            </div>

            {/* Dialog footer */}
            <div className="border-t px-4 py-2.5 flex justify-end gap-2 bg-slate-50 rounded-b">
              <Button
                size="sm"
                className="h-8 bg-[#1a4a8a] hover:bg-[#153a70] text-xs gap-1"
                onClick={handleAdd}
                disabled={!form.hoTen.trim() || createPatient.isPending}
              >
                <Save className="h-3.5 w-3.5" />
                {createPatient.isPending ? 'Đang lưu...' : 'Lưu'}
              </Button>
              <Button size="sm" variant="outline" className="h-8 text-xs gap-1 text-red-500" onClick={() => setShowAddDialog(false)}>
                <X className="h-3.5 w-3.5" /> Đóng lại
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
