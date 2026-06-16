'use client'

import { useState } from 'react'
import {
  Stethoscope, Package, Building2, Pill,
  MessageSquare, TrendingUp, TrendingDown, Tag,
  Users, Plus, Pencil, Trash2, RefreshCw, Save,
  ChevronRight, X,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { cn } from '@/lib/utils'

// ─── Types ────────────────────────────────────────────────────────────────────

type CatalogTab =
  | 'treatment-groups'
  | 'materials'
  | 'suppliers'
  | 'medicines'
  | 'advice'
  | 'revenue-cats'
  | 'expense-cats'
  | 'promotions'
  | 'customer-sources'

const TABS: { id: CatalogTab; label: string; icon: React.ElementType }[] = [
  { id: 'treatment-groups', label: 'Nhóm thủ thuật', icon: Stethoscope },
  { id: 'materials', label: 'Vật liệu - Vật tư tiêu hao', icon: Package },
  { id: 'suppliers', label: 'Nhà cung cấp Labo', icon: Building2 },
  { id: 'medicines', label: 'Thuốc - Mẫu đơn thuốc', icon: Pill },
  { id: 'advice', label: 'Danh mục lời dặn', icon: MessageSquare },
  { id: 'revenue-cats', label: 'Các khoản thu', icon: TrendingUp },
  { id: 'expense-cats', label: 'Các khoản chi', icon: TrendingDown },
  { id: 'promotions', label: 'Chương trình KM', icon: Tag },
  { id: 'customer-sources', label: 'Nguồn khách hàng', icon: Users },
]

// ─── Shared toolbar ───────────────────────────────────────────────────────────

function CrudToolbar({
  onAdd, onEdit, onDelete, onSave, onRefresh,
  hasSelection = false,
}: {
  onAdd?: () => void
  onEdit?: () => void
  onDelete?: () => void
  onSave?: () => void
  onRefresh?: () => void
  hasSelection?: boolean
}) {
  return (
    <div className="bg-white border-b px-3 py-1.5 flex items-center gap-1">
      <Button size="sm" variant="outline" className="h-7 gap-1 text-xs" onClick={onAdd}>
        <Plus className="h-3.5 w-3.5 text-teal-600" /> Thêm
      </Button>
      <Button size="sm" variant="outline" className="h-7 gap-1 text-xs" disabled={!hasSelection} onClick={onEdit}>
        <Pencil className="h-3.5 w-3.5" /> Sửa
      </Button>
      <Button size="sm" variant="outline" className="h-7 gap-1 text-xs text-red-600 hover:text-red-700" disabled={!hasSelection} onClick={onDelete}>
        <Trash2 className="h-3.5 w-3.5" /> Xóa
      </Button>
      <div className="h-5 w-px bg-slate-200 mx-0.5" />
      <Button size="sm" variant="outline" className="h-7 gap-1 text-xs" onClick={onSave}>
        <Save className="h-3.5 w-3.5" /> Lưu
      </Button>
      <Button size="sm" variant="ghost" className="h-7 gap-1 text-xs" onClick={onRefresh}>
        <RefreshCw className="h-3.5 w-3.5" /> Refresh
      </Button>
    </div>
  )
}

// ─── Treatment Groups ─────────────────────────────────────────────────────────
// exported as CatalogTreatmentGroupsView for standalone workspace tab use

type Procedure = { id: number; tenThuThuat: string; donGia: number; giamGia: number; donVi?: string }
type TreatmentGroup = { id: number; tenNhom: string; procedures: Procedure[] }

const INITIAL_GROUPS: TreatmentGroup[] = [
  { id: 1, tenNhom: 'Thuốc', procedures: [
    { id: 1, tenThuThuat: 'Thuốc chống sún Flo', donGia: 100000, giamGia: 0 },
    { id: 2, tenThuThuat: 'Thuốc bôi viêm lợi', donGia: 100000, giamGia: 0 },
    { id: 3, tenThuThuat: 'Thuốc chống sún SDF', donGia: 300000, giamGia: 0 },
  ]},
  { id: 2, tenNhom: 'ĐIỀU TRỊ VIÊM NHA CHU', procedures: [] },
  { id: 3, tenNhom: 'CẤY GHÉP IMPLANT', procedures: [
    { id: 4, tenThuThuat: 'Implant HIOsstem (USA)', donGia: 25000000, giamGia: 0 },
    { id: 5, tenThuThuat: 'Implant Osstem SOI (Hàn Quốc)', donGia: 18000000, giamGia: 0 },
    { id: 6, tenThuThuat: 'Implant Osstem (Hàn Quốc)', donGia: 15000000, giamGia: 0 },
    { id: 7, tenThuThuat: 'Implant Kontact (Pháp)', donGia: 20000000, giamGia: 0 },
    { id: 8, tenThuThuat: 'trồng răng giả sứ zirconia implant', donGia: 0, giamGia: 0 },
  ]},
  { id: 4, tenNhom: 'Điều trị tủy', procedures: [
    { id: 9, tenThuThuat: 'Bảo tồn tủy răng bằng MTA', donGia: 800000, giamGia: 0 },
    { id: 10, tenThuThuat: 'Điều trị tủy người lớn', donGia: 500000, giamGia: 0 },
    { id: 11, tenThuThuat: 'Điều trị tủy răng sữa', donGia: 350000, giamGia: 0 },
  ]},
  { id: 5, tenNhom: 'ĐIỀU TRỊ RĂNG TRẺ EM', procedures: [] },
  { id: 6, tenNhom: 'HÀN RĂNG', procedures: [] },
  { id: 7, tenNhom: 'PHỤC HÌNH RĂNG SỨ CỐ ĐỊNH', procedures: [] },
  { id: 8, tenNhom: 'TIỂU PHẪU', procedures: [] },
  { id: 9, tenNhom: 'PHỤC HÌNH RĂNG THÁO LẮP', procedures: [] },
  { id: 10, tenNhom: 'CHỈNH NHA', procedures: [] },
  { id: 11, tenNhom: 'TẨY TRẮNG + ĐÍNH ĐÁ', procedures: [] },
  { id: 12, tenNhom: 'VENEER', procedures: [] },
  { id: 13, tenNhom: 'LẤY CAO RĂNG + ĐÁNH BÓNG', procedures: [] },
  { id: 14, tenNhom: 'BỆNH NHÂN TÁI KHÁM', procedures: [] },
  { id: 15, tenNhom: 'BỆNH NHÂN KHÁM VÀ TƯ VẤN', procedures: [] },
  { id: 16, tenNhom: 'BỆNH NHÂN CHỌN VẬT LIỆU SAU', procedures: [] },
  { id: 17, tenNhom: 'Cắt chỉ', procedures: [] },
]

export function CatalogTreatmentGroupsView() {
  const [groups, setGroups] = useState<TreatmentGroup[]>(INITIAL_GROUPS)
  const [selectedGroupId, setSelectedGroupId] = useState<number | null>(INITIAL_GROUPS[0].id)
  const [selectedProcId, setSelectedProcId] = useState<number | null>(null)
  const [newGroupName, setNewGroupName] = useState('')
  const [newProc, setNewProc] = useState({ tenThuThuat: '', donGia: '', giamGia: '0', donVi: '' })
  const [showAddGroup, setShowAddGroup] = useState(false)
  const [showAddProc, setShowAddProc] = useState(false)

  const selectedGroup = groups.find(g => g.id === selectedGroupId)

  const addGroup = () => {
    if (!newGroupName.trim()) return
    const id = Math.max(0, ...groups.map(g => g.id)) + 1
    setGroups([...groups, { id, tenNhom: newGroupName.trim(), procedures: [] }])
    setNewGroupName('')
    setShowAddGroup(false)
  }

  const deleteGroup = () => {
    if (!selectedGroupId) return
    setGroups(groups.filter(g => g.id !== selectedGroupId))
    setSelectedGroupId(null)
  }

  const addProcedure = () => {
    if (!selectedGroupId || !newProc.tenThuThuat.trim()) return
    const maxId = Math.max(0, ...groups.flatMap(g => g.procedures.map(p => p.id))) + 1
    setGroups(groups.map(g => g.id === selectedGroupId
      ? { ...g, procedures: [...g.procedures, {
          id: maxId,
          tenThuThuat: newProc.tenThuThuat.trim(),
          donGia: Number(newProc.donGia) || 0,
          giamGia: Number(newProc.giamGia) || 0,
          donVi: newProc.donVi,
        }]}
      : g
    ))
    setNewProc({ tenThuThuat: '', donGia: '', giamGia: '0', donVi: '' })
    setShowAddProc(false)
  }

  const deleteProc = () => {
    if (!selectedGroupId || !selectedProcId) return
    setGroups(groups.map(g => g.id === selectedGroupId
      ? { ...g, procedures: g.procedures.filter(p => p.id !== selectedProcId) }
      : g
    ))
    setSelectedProcId(null)
  }

  return (
    <div className="h-full flex">
      {/* Left: Groups */}
      <div className="w-72 border-r flex flex-col bg-white">
        <div className="px-3 py-2 bg-teal-600 text-white text-xs font-bold uppercase tracking-wide">
          Nhóm thủ thuật
        </div>
        <CrudToolbar
          hasSelection={!!selectedGroupId}
          onAdd={() => setShowAddGroup(v => !v)}
          onDelete={deleteGroup}
        />
        {showAddGroup && (
          <div className="px-3 py-2 border-b bg-teal-50 flex gap-2">
            <Input
              value={newGroupName}
              onChange={e => setNewGroupName(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && addGroup()}
              placeholder="Tên nhóm..."
              className="h-7 text-xs flex-1"
              autoFocus
            />
            <Button size="sm" className="h-7 px-2 bg-teal-600 hover:bg-teal-700" onClick={addGroup}>
              <Save className="h-3.5 w-3.5" />
            </Button>
          </div>
        )}
        <div className="flex-1 overflow-y-auto">
          {groups.map((g, i) => (
            <div
              key={g.id}
              onClick={() => { setSelectedGroupId(g.id); setSelectedProcId(null) }}
              className={cn(
                'flex items-center gap-2 px-3 py-2 border-b text-xs cursor-pointer select-none transition-colors',
                selectedGroupId === g.id
                  ? 'bg-teal-100 text-teal-800 font-semibold'
                  : 'hover:bg-slate-50 text-slate-700',
              )}
            >
              <span className="text-slate-400 w-5 shrink-0 font-mono">{i + 1}</span>
              <span className="flex-1 truncate">{g.tenNhom}</span>
              {selectedGroupId === g.id && <ChevronRight className="h-3.5 w-3.5 text-teal-500 shrink-0" />}
            </div>
          ))}
        </div>
      </div>

      {/* Right: Procedures */}
      <div className="flex-1 flex flex-col bg-white">
        <div className="px-3 py-2 bg-slate-100 border-b text-xs font-bold uppercase tracking-wide text-slate-600">
          Thủ thuật {selectedGroup ? `— ${selectedGroup.tenNhom}` : ''}
        </div>
        {selectedGroup ? (
          <>
            <CrudToolbar
              hasSelection={!!selectedProcId}
              onAdd={() => setShowAddProc(v => !v)}
              onDelete={deleteProc}
            />
            {showAddProc && (
              <div className="px-3 py-2 border-b bg-teal-50 flex gap-2 flex-wrap">
                <Input
                  value={newProc.tenThuThuat}
                  onChange={e => setNewProc(p => ({ ...p, tenThuThuat: e.target.value }))}
                  placeholder="Tên thủ thuật..."
                  className="h-7 text-xs w-48"
                  autoFocus
                />
                <Input
                  value={newProc.donVi}
                  onChange={e => setNewProc(p => ({ ...p, donVi: e.target.value }))}
                  placeholder="Đơn vị..."
                  className="h-7 text-xs w-24"
                />
                <Input
                  type="number"
                  value={newProc.donGia}
                  onChange={e => setNewProc(p => ({ ...p, donGia: e.target.value }))}
                  placeholder="Đơn giá..."
                  className="h-7 text-xs w-32 text-right"
                />
                <Input
                  type="number"
                  value={newProc.giamGia}
                  onChange={e => setNewProc(p => ({ ...p, giamGia: e.target.value }))}
                  placeholder="Giảm giá..."
                  className="h-7 text-xs w-24 text-right"
                />
                <Button size="sm" className="h-7 px-3 bg-teal-600 hover:bg-teal-700" onClick={addProcedure}>
                  <Save className="h-3.5 w-3.5 mr-1" /> Lưu
                </Button>
              </div>
            )}
            <div className="flex-1 overflow-auto">
              <table className="w-full text-xs">
                <thead className="sticky top-0 bg-slate-100 border-b z-10">
                  <tr>
                    <th className="text-left px-4 py-2.5 font-semibold text-slate-600 w-8">#</th>
                    <th className="text-left px-3 py-2.5 font-semibold text-slate-600">Tên thủ thuật</th>
                    <th className="text-left px-3 py-2.5 font-semibold text-slate-600 w-24">Đơn vị</th>
                    <th className="text-right px-3 py-2.5 font-semibold text-slate-600 w-32">Đơn giá</th>
                    <th className="text-right px-3 py-2.5 font-semibold text-slate-600 w-24">Giảm giá</th>
                  </tr>
                </thead>
                <tbody>
                  {selectedGroup.procedures.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="px-4 py-8 text-center text-slate-400">Chưa có thủ thuật nào</td>
                    </tr>
                  ) : selectedGroup.procedures.map((p, i) => (
                    <tr
                      key={p.id}
                      onClick={() => setSelectedProcId(p.id)}
                      className={cn(
                        'border-b cursor-pointer transition-colors',
                        selectedProcId === p.id ? 'bg-teal-50' : 'hover:bg-slate-50',
                      )}
                    >
                      <td className="px-4 py-2.5 text-slate-400 font-mono">{i + 1}</td>
                      <td className="px-3 py-2.5 font-medium text-slate-700">{p.tenThuThuat}</td>
                      <td className="px-3 py-2.5 text-slate-500">{p.donVi ?? '—'}</td>
                      <td className="px-3 py-2.5 text-right font-semibold text-teal-700">
                        {p.donGia.toLocaleString('vi-VN')}
                      </td>
                      <td className="px-3 py-2.5 text-right text-slate-500">{p.giamGia}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center text-slate-400 text-sm">
            Chọn nhóm thủ thuật bên trái
          </div>
        )}
      </div>
    </div>
  )
}

// ─── Materials ────────────────────────────────────────────────────────────────

type Material = {
  id: number; tenVatLieu: string; donVi: string; donGia: number
  hanSuDung?: string; vatTuTieuHao: boolean; vatTuDatXuong: boolean
}

const INITIAL_MATERIALS: Material[] = [
  { id: 1, tenVatLieu: 'Chẻ nướu', donVi: 'Tuýp', donGia: 105000, vatTuTieuHao: true, vatTuDatXuong: false },
  { id: 2, tenVatLieu: 'Cồn 70 độ', donVi: 'Lít', donGia: 26000, vatTuTieuHao: false, vatTuDatXuong: true },
  { id: 3, tenVatLieu: 'Gặt chụp Pakistan', donVi: 'Hộp', donGia: 110000, vatTuTieuHao: false, vatTuDatXuong: true },
  { id: 4, tenVatLieu: 'Bông cầm máu', donVi: 'Gói', donGia: 12000, vatTuTieuHao: false, vatTuDatXuong: true },
  { id: 5, tenVatLieu: 'Giấy lau tay khoan Cavide', donVi: '', donGia: 0, vatTuTieuHao: true, vatTuDatXuong: true },
  { id: 6, tenVatLieu: 'Vật liệu làm răng tạm Luxatemp A1', donVi: 'Hộp', donGia: 2290000, vatTuTieuHao: false, vatTuDatXuong: true },
  { id: 7, tenVatLieu: 'Kim bẻ thanh cao', donVi: 'Cái', donGia: 152000, vatTuTieuHao: false, vatTuDatXuong: true },
  { id: 8, tenVatLieu: 'Cục cẩn', donVi: 'Cái', donGia: 35000, vatTuTieuHao: false, vatTuDatXuong: true },
  { id: 9, tenVatLieu: 'Povidone', donVi: 'Lọ', donGia: 60000, vatTuTieuHao: false, vatTuDatXuong: true },
  { id: 10, tenVatLieu: 'Mũ giấy nữ', donVi: 'Túi', donGia: 1400, vatTuTieuHao: false, vatTuDatXuong: true },
  { id: 11, tenVatLieu: 'Bơm tiêm nhựa 5ml màu vàng (100 cái/hộp)', donVi: 'Hộp', donGia: 710, vatTuTieuHao: false, vatTuDatXuong: true },
  { id: 12, tenVatLieu: 'Bông y tế (Bảo Thạch)', donVi: 'Kg', donGia: 170000, vatTuTieuHao: false, vatTuDatXuong: true },
  { id: 13, tenVatLieu: 'Oxi già', donVi: 'Chai', donGia: 53000, vatTuTieuHao: false, vatTuDatXuong: true },
  { id: 14, tenVatLieu: 'Gạc mét', donVi: '20m', donGia: 70000, vatTuTieuHao: false, vatTuDatXuong: true },
  { id: 15, tenVatLieu: 'Đầu lấy cao ART/BSM dưới nướu P100', donVi: 'Cái', donGia: 750000, vatTuTieuHao: false, vatTuDatXuong: true },
  { id: 16, tenVatLieu: 'Đầu lấy cao ART/BSM trên nướu P100', donVi: 'Cái', donGia: 750000, vatTuTieuHao: false, vatTuDatXuong: true },
  { id: 17, tenVatLieu: 'Bông gòn (túi 10 cuộn)', donVi: 'túi/10 cuộn', donGia: 100000, vatTuTieuHao: false, vatTuDatXuong: true },
  { id: 18, tenVatLieu: 'Hộp đựng bông tròn TB phi 8', donVi: 'Hộp', donGia: 27000, vatTuTieuHao: false, vatTuDatXuong: true },
  { id: 19, tenVatLieu: 'Hộp inox chữ nhật (to)(KT:22x10x5)', donVi: 'Hộp', donGia: 35000, vatTuTieuHao: false, vatTuDatXuong: true },
  { id: 20, tenVatLieu: 'Banh môi dùng 1 lần (Optragate-Vivadent)', donVi: 'Chiếc', donGia: 50000, vatTuTieuHao: false, vatTuDatXuong: true },
]

type MaterialForm = { tenVatLieu: string; maBach: string; donVi: string; donGia: string; hanSuDung: string; vatTuTieuHao: boolean; vatTuDatXuong: boolean }

const EMPTY_MAT_FORM: MaterialForm = { tenVatLieu: '', maBach: '', donVi: '', donGia: '', hanSuDung: '', vatTuTieuHao: false, vatTuDatXuong: false }

export function CatalogMaterialsView() {
  const [materials, setMaterials] = useState<Material[]>(INITIAL_MATERIALS)
  const [selected, setSelected] = useState<number | null>(null)
  const [search, setSearch] = useState('')
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingId, setEditingId] = useState<number | null>(null)
  const [form, setForm] = useState<MaterialForm>(EMPTY_MAT_FORM)

  const filtered = materials.filter(m =>
    m.tenVatLieu.toLowerCase().includes(search.toLowerCase())
  )

  const openAdd = () => {
    setEditingId(null)
    setForm(EMPTY_MAT_FORM)
    setDialogOpen(true)
  }

  const openEdit = () => {
    if (!selected) return
    const m = materials.find(x => x.id === selected)
    if (!m) return
    setEditingId(m.id)
    setForm({ tenVatLieu: m.tenVatLieu, maBach: '', donVi: m.donVi, donGia: String(m.donGia || ''), hanSuDung: m.hanSuDung ?? '', vatTuTieuHao: m.vatTuTieuHao, vatTuDatXuong: m.vatTuDatXuong })
    setDialogOpen(true)
  }

  const handleDelete = () => {
    if (!selected) return
    setMaterials(materials.filter(m => m.id !== selected))
    setSelected(null)
  }

  const handleSave = () => {
    if (!form.tenVatLieu.trim()) return
    const donGia = Number(form.donGia) || 0
    if (editingId) {
      setMaterials(materials.map(m => m.id === editingId ? { ...m, tenVatLieu: form.tenVatLieu, donVi: form.donVi, donGia, hanSuDung: form.hanSuDung || undefined, vatTuTieuHao: form.vatTuTieuHao, vatTuDatXuong: form.vatTuDatXuong } : m))
    } else {
      const id = Math.max(0, ...materials.map(m => m.id)) + 1
      setMaterials([...materials, { id, tenVatLieu: form.tenVatLieu, donVi: form.donVi, donGia, hanSuDung: form.hanSuDung || undefined, vatTuTieuHao: form.vatTuTieuHao, vatTuDatXuong: form.vatTuDatXuong }])
    }
    setDialogOpen(false)
  }

  const setF = <K extends keyof MaterialForm>(k: K, v: MaterialForm[K]) => setForm(f => ({ ...f, [k]: v }))

  return (
    <div className="h-full flex flex-col relative">
      <div className="bg-teal-600 px-4 py-2 text-white text-sm font-bold uppercase tracking-wide text-center">
        Danh mục vật liệu - Vật tư tiêu hao
      </div>

      {/* Toolbar + search */}
      <div className="bg-white border-b px-3 py-1.5 flex items-center gap-1">
        <Button size="sm" variant="outline" className="h-7 gap-1 text-xs" onClick={openAdd}>
          <Plus className="h-3.5 w-3.5 text-teal-600" /> Thêm
        </Button>
        <Button size="sm" variant="outline" className="h-7 gap-1 text-xs" disabled={!selected} onClick={openEdit}>
          <Pencil className="h-3.5 w-3.5" /> Sửa
        </Button>
        <Button size="sm" variant="outline" className="h-7 gap-1 text-xs text-red-600 hover:text-red-700" disabled={!selected} onClick={handleDelete}>
          <Trash2 className="h-3.5 w-3.5" /> Xóa
        </Button>
        <div className="h-5 w-px bg-slate-200 mx-0.5" />
        <Button size="sm" variant="ghost" className="h-7 gap-1 text-xs" onClick={() => { setMaterials(INITIAL_MATERIALS); setSelected(null) }}>
          <RefreshCw className="h-3.5 w-3.5" /> Refresh
        </Button>
        <div className="h-5 w-px bg-slate-200 mx-0.5" />
        <Button size="sm" variant="ghost" className="h-7 gap-1 text-xs text-slate-500">
          <X className="h-3.5 w-3.5" /> Đóng lại
        </Button>
        <div className="flex-1" />
        <span className="text-xs text-slate-500">Tên vật liệu:</span>
        <Input value={search} onChange={e => setSearch(e.target.value)} placeholder="Tìm kiếm..." className="h-7 text-xs w-44" />
        <Button size="sm" className="h-7 px-2 bg-teal-600 hover:bg-teal-700 text-xs">Tìm kiếm</Button>
      </div>

      {/* Sub-header */}
      <div className="bg-slate-50 border-b px-4 py-1 text-xs font-semibold text-slate-600">
        Danh sách vật liệu
      </div>

      <div className="flex-1 overflow-auto">
        <table className="w-full text-xs">
          <thead className="sticky top-0 bg-slate-100 border-b z-10">
            <tr>
              <th className="text-left px-4 py-2.5 font-semibold text-slate-600 w-8">#</th>
              <th className="text-left px-3 py-2.5 font-semibold text-slate-600">Tên vật liệu - Vật tư tiêu hao</th>
              <th className="text-left px-3 py-2.5 font-semibold text-slate-600 w-24">Đơn vị</th>
              <th className="text-right px-3 py-2.5 font-semibold text-slate-600 w-28">Đơn giá</th>
              <th className="text-left px-3 py-2.5 font-semibold text-slate-600 w-28">Hạn sử dụng</th>
              <th className="text-center px-3 py-2.5 font-semibold text-slate-600 w-28">Vật tư tiêu hao</th>
              <th className="text-center px-3 py-2.5 font-semibold text-slate-600 w-28">Vật tư đặt xưởng</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((m, i) => (
              <tr
                key={m.id}
                onClick={() => setSelected(m.id)}
                className={cn(
                  'border-b cursor-pointer transition-colors',
                  selected === m.id ? 'bg-teal-50' : 'hover:bg-slate-50',
                )}
              >
                <td className="px-4 py-2 text-slate-400 font-mono">{i + 1}</td>
                <td className="px-3 py-2 font-medium text-slate-700">{m.tenVatLieu}</td>
                <td className="px-3 py-2 text-slate-500">{m.donVi}</td>
                <td className="px-3 py-2 text-right text-slate-700">
                  {m.donGia > 0 ? m.donGia.toLocaleString('vi-VN') : ''}
                </td>
                <td className="px-3 py-2 text-slate-400">{m.hanSuDung ?? ''}</td>
                <td className="px-3 py-2 text-center">
                  <input type="checkbox" checked={m.vatTuTieuHao} readOnly className="accent-teal-600" />
                </td>
                <td className="px-3 py-2 text-center">
                  <input type="checkbox" checked={m.vatTuDatXuong} readOnly className="accent-teal-600" />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Add / Edit dialog */}
      {dialogOpen && (
        <div className="absolute inset-0 z-50 flex items-start justify-center overflow-y-auto py-4 bg-black/40">
          <div className="bg-white rounded shadow-xl w-96 flex flex-col">
            <div className="bg-teal-600 px-4 py-2.5 rounded-t flex items-center justify-between">
              <span className="text-white text-sm font-bold uppercase tracking-wide">
                {editingId ? 'Cập nhật vật liệu' : 'Thêm vật liệu mới'}
              </span>
              <button onClick={() => setDialogOpen(false)} className="text-teal-200 hover:text-white">
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="p-4 flex flex-col gap-3">
              <div className="flex flex-col gap-1">
                <label className="text-xs font-semibold text-slate-600">Tên vật liệu <span className="text-red-500">*</span></label>
                <Input value={form.tenVatLieu} onChange={e => setF('tenVatLieu', e.target.value)} className="h-8 text-sm" placeholder="Nhập tên vật liệu" />
              </div>
              <div className="flex flex-col gap-1">
                <label className="text-xs font-semibold text-slate-600">Mã vạch</label>
                <Input value={form.maBach} onChange={e => setF('maBach', e.target.value)} className="h-8 text-sm" placeholder="Mã vạch (tuỳ chọn)" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="flex flex-col gap-1">
                  <label className="text-xs font-semibold text-slate-600">Đơn vị</label>
                  <Input value={form.donVi} onChange={e => setF('donVi', e.target.value)} className="h-8 text-sm" placeholder="Hộp, Lít, Cái..." />
                </div>
                <div className="flex flex-col gap-1">
                  <label className="text-xs font-semibold text-slate-600">Đơn giá (VNĐ)</label>
                  <Input type="number" value={form.donGia} onChange={e => setF('donGia', e.target.value)} className="h-8 text-sm" placeholder="0" />
                </div>
              </div>
              <div className="flex flex-col gap-1">
                <label className="text-xs font-semibold text-slate-600">Hạn sử dụng</label>
                <Input type="date" value={form.hanSuDung} onChange={e => setF('hanSuDung', e.target.value)} className="h-8 text-sm" />
              </div>
              <div className="flex flex-col gap-1.5 pt-1">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" checked={form.vatTuTieuHao} onChange={e => setF('vatTuTieuHao', e.target.checked)} className="accent-teal-600 h-3.5 w-3.5" />
                  <span className="text-xs text-slate-700">Vật tư tiêu hao</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" checked={form.vatTuDatXuong} onChange={e => setF('vatTuDatXuong', e.target.checked)} className="accent-teal-600 h-3.5 w-3.5" />
                  <span className="text-xs text-slate-700">Vật liệu đặt xưởng</span>
                </label>
              </div>
            </div>
            <div className="border-t px-4 py-3 flex justify-end gap-2 bg-slate-50 rounded-b">
              <Button size="sm" className="h-8 bg-teal-600 hover:bg-teal-700 text-xs gap-1" onClick={handleSave} disabled={!form.tenVatLieu.trim()}>
                <Save className="h-3.5 w-3.5" /> Lưu
              </Button>
              <Button size="sm" variant="outline" className="h-8 text-xs gap-1" onClick={() => setDialogOpen(false)}>
                <X className="h-3.5 w-3.5" /> Đóng lại
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

// ─── Suppliers ────────────────────────────────────────────────────────────────

type Supplier = {
  id: number; tenNCC: string; soDienThoai: string; email: string
  diaChi: string; nguoiLienHe: string; sdtNguoiLienHe: string
}

const INITIAL_SUPPLIERS: Supplier[] = [
  {
    id: 1, tenNCC: 'labo VIVADENT', soDienThoai: '08.2241.6966',
    email: 'labovivadent@gmail.com', diaChi: '66/22 Trần Văn Quang, P10, Q Tân Bình, Tp HCM',
    nguoiLienHe: 'Thông', sdtNguoiLienHe: '0987459337',
  },
  {
    id: 2, tenNCC: 'Labo Nhật Minh', soDienThoai: '08.3830.0087',
    email: 'nhatminhlab@gmail.com', diaChi: '509 An Dương Vương, P8, Q5, TPHCM',
    nguoiLienHe: 'Mrs Linh', sdtNguoiLienHe: '0949792765',
  },
]

type SupplierForm = { tenNCC: string; soDienThoai: string; email: string; diaChi: string; nguoiLienHe: string; sdtNguoiLienHe: string }

const EMPTY_SUP_FORM: SupplierForm = { tenNCC: '', soDienThoai: '', email: '', diaChi: '', nguoiLienHe: '', sdtNguoiLienHe: '' }

export function CatalogSuppliersView() {
  const [suppliers, setSuppliers] = useState<Supplier[]>(INITIAL_SUPPLIERS)
  const [selected, setSelected] = useState<number | null>(null)
  const [search, setSearch] = useState('')
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingId, setEditingId] = useState<number | null>(null)
  const [form, setForm] = useState<SupplierForm>(EMPTY_SUP_FORM)

  const filtered = suppliers.filter(s =>
    s.tenNCC.toLowerCase().includes(search.toLowerCase())
  )

  const openAdd = () => {
    setEditingId(null)
    setForm(EMPTY_SUP_FORM)
    setDialogOpen(true)
  }

  const openEdit = () => {
    if (!selected) return
    const s = suppliers.find(x => x.id === selected)
    if (!s) return
    setEditingId(s.id)
    setForm({ tenNCC: s.tenNCC, soDienThoai: s.soDienThoai, email: s.email, diaChi: s.diaChi, nguoiLienHe: s.nguoiLienHe, sdtNguoiLienHe: s.sdtNguoiLienHe })
    setDialogOpen(true)
  }

  const handleDelete = () => {
    if (!selected) return
    setSuppliers(suppliers.filter(s => s.id !== selected))
    setSelected(null)
  }

  const handleSave = () => {
    if (!form.tenNCC.trim()) return
    if (editingId) {
      setSuppliers(suppliers.map(s => s.id === editingId ? { ...s, ...form } : s))
    } else {
      const id = Math.max(0, ...suppliers.map(s => s.id)) + 1
      setSuppliers([...suppliers, { id, ...form }])
    }
    setDialogOpen(false)
  }

  const setF = <K extends keyof SupplierForm>(k: K, v: SupplierForm[K]) => setForm(f => ({ ...f, [k]: v }))

  return (
    <div className="h-full flex flex-col relative">
      <div className="bg-teal-600 px-4 py-2 text-white text-sm font-bold uppercase tracking-wide text-center">
        Danh sách nhà cung cấp
      </div>

      {/* Toolbar + search */}
      <div className="bg-white border-b px-3 py-1.5 flex items-center gap-1">
        <Button size="sm" variant="outline" className="h-7 gap-1 text-xs" onClick={openAdd}>
          <Plus className="h-3.5 w-3.5 text-teal-600" /> Thêm
        </Button>
        <Button size="sm" variant="outline" className="h-7 gap-1 text-xs" disabled={!selected} onClick={openEdit}>
          <Pencil className="h-3.5 w-3.5" /> Sửa
        </Button>
        <Button size="sm" variant="outline" className="h-7 gap-1 text-xs text-red-600 hover:text-red-700" disabled={!selected} onClick={handleDelete}>
          <Trash2 className="h-3.5 w-3.5" /> Xóa
        </Button>
        <div className="h-5 w-px bg-slate-200 mx-0.5" />
        <Button size="sm" variant="ghost" className="h-7 gap-1 text-xs" onClick={() => { setSuppliers(INITIAL_SUPPLIERS); setSelected(null) }}>
          <RefreshCw className="h-3.5 w-3.5" /> Refresh
        </Button>
        <div className="h-5 w-px bg-slate-200 mx-0.5" />
        <Button size="sm" variant="outline" className="h-7 gap-1 text-xs text-slate-600" disabled={!selected}>
          <TrendingDown className="h-3.5 w-3.5" /> Chi tiêu cho NCC...
        </Button>
        <div className="h-5 w-px bg-slate-200 mx-0.5" />
        <Button size="sm" variant="ghost" className="h-7 gap-1 text-xs text-slate-500">
          <X className="h-3.5 w-3.5" /> Đóng lại
        </Button>
        <div className="flex-1" />
        <span className="text-xs text-slate-500">Tên NCC:</span>
        <Input value={search} onChange={e => setSearch(e.target.value)} placeholder="Tìm kiếm..." className="h-7 text-xs w-44" />
        <Button size="sm" className="h-7 px-2 bg-teal-600 hover:bg-teal-700 text-xs">Tìm kiếm</Button>
      </div>

      <div className="flex-1 overflow-auto">
        <table className="w-full text-xs">
          <thead className="sticky top-0 bg-slate-100 border-b z-10">
            <tr>
              <th className="text-left px-4 py-2.5 font-semibold text-slate-600 w-8">#</th>
              <th className="text-left px-3 py-2.5 font-semibold text-slate-600">Tên nhà cung cấp</th>
              <th className="text-left px-3 py-2.5 font-semibold text-slate-600 w-32">Số điện thoại</th>
              <th className="text-left px-3 py-2.5 font-semibold text-slate-600 w-48">Email</th>
              <th className="text-left px-3 py-2.5 font-semibold text-slate-600">Địa chỉ</th>
              <th className="text-left px-3 py-2.5 font-semibold text-slate-600 w-32">Người liên hệ</th>
              <th className="text-left px-3 py-2.5 font-semibold text-slate-600 w-32">SĐT người L.Hệ</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((s, i) => (
              <tr
                key={s.id}
                onClick={() => setSelected(s.id)}
                className={cn(
                  'border-b cursor-pointer transition-colors',
                  selected === s.id ? 'bg-teal-50' : 'hover:bg-slate-50',
                )}
              >
                <td className="px-4 py-2.5 text-slate-400 font-mono">{i + 1}</td>
                <td className="px-3 py-2.5 font-medium text-slate-700">{s.tenNCC}</td>
                <td className="px-3 py-2.5 text-slate-500">{s.soDienThoai}</td>
                <td className="px-3 py-2.5 text-slate-500">{s.email}</td>
                <td className="px-3 py-2.5 text-slate-500">{s.diaChi}</td>
                <td className="px-3 py-2.5 text-slate-500">{s.nguoiLienHe}</td>
                <td className="px-3 py-2.5 text-slate-500">{s.sdtNguoiLienHe}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Add / Edit dialog */}
      {dialogOpen && (
        <div className="absolute inset-0 z-50 flex items-start justify-center overflow-y-auto py-4 bg-black/40">
          <div className="bg-white rounded shadow-xl w-[26rem] flex flex-col">
            <div className="bg-teal-600 px-4 py-2.5 rounded-t flex items-center justify-between">
              <span className="text-white text-sm font-bold uppercase tracking-wide">
                {editingId ? 'Cập nhật nhà cung cấp' : 'Thêm nhà cung cấp'}
              </span>
              <button onClick={() => setDialogOpen(false)} className="text-teal-200 hover:text-white">
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="p-4 flex flex-col gap-3">
              <div className="flex flex-col gap-1">
                <label className="text-xs font-semibold text-slate-600">Nhà cung cấp <span className="text-red-500">*</span></label>
                <Input value={form.tenNCC} onChange={e => setF('tenNCC', e.target.value)} className="h-8 text-sm" placeholder="Tên nhà cung cấp" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="flex flex-col gap-1">
                  <label className="text-xs font-semibold text-slate-600">Số điện thoại</label>
                  <Input value={form.soDienThoai} onChange={e => setF('soDienThoai', e.target.value)} className="h-8 text-sm" placeholder="08x..." />
                </div>
                <div className="flex flex-col gap-1">
                  <label className="text-xs font-semibold text-slate-600">Email</label>
                  <Input type="email" value={form.email} onChange={e => setF('email', e.target.value)} className="h-8 text-sm" placeholder="email@..." />
                </div>
              </div>
              <div className="flex flex-col gap-1">
                <label className="text-xs font-semibold text-slate-600">Địa chỉ</label>
                <Input value={form.diaChi} onChange={e => setF('diaChi', e.target.value)} className="h-8 text-sm" placeholder="Địa chỉ" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="flex flex-col gap-1">
                  <label className="text-xs font-semibold text-slate-600">Người liên hệ</label>
                  <Input value={form.nguoiLienHe} onChange={e => setF('nguoiLienHe', e.target.value)} className="h-8 text-sm" placeholder="Họ tên" />
                </div>
                <div className="flex flex-col gap-1">
                  <label className="text-xs font-semibold text-slate-600">SĐT người L.Hệ</label>
                  <Input value={form.sdtNguoiLienHe} onChange={e => setF('sdtNguoiLienHe', e.target.value)} className="h-8 text-sm" placeholder="09x..." />
                </div>
              </div>
            </div>
            <div className="border-t px-4 py-3 flex justify-end gap-2 bg-slate-50 rounded-b">
              <Button size="sm" className="h-8 bg-teal-600 hover:bg-teal-700 text-xs gap-1" onClick={handleSave} disabled={!form.tenNCC.trim()}>
                <Save className="h-3.5 w-3.5" /> Lưu
              </Button>
              <Button size="sm" variant="outline" className="h-8 text-xs gap-1" onClick={() => setDialogOpen(false)}>
                <X className="h-3.5 w-3.5" /> Đóng lại
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

// ─── Medicines & Prescription Templates ──────────────────────────────────────

type Medicine = {
  id: number; tenThuoc: string; donVi: string; luongDung: string; congDung: string
}

type PrescriptionTemplate = {
  id: number; tenMau: string
  items: { tenThuoc: string; soLuong: number; huongDanSuDung: string }[]
}

const INITIAL_MEDICINES: Medicine[] = [
  { id: 1, tenThuoc: 'Novogyl', donVi: 'Viên', luongDung: 'Ngày uống 4 viên chia 2 lần (sau ăn)', congDung: 'Kháng sinh' },
  { id: 2, tenThuoc: 'Alphachoay', donVi: 'Viên', luongDung: 'Ngày uống 4 viên chia 2 lần (sau ăn)', congDung: 'Kháng viêm' },
  { id: 3, tenThuoc: 'Pretnisolon 5mg', donVi: 'Viên', luongDung: 'Ngày uống 4 viên 2 lần sáng, chiều sau ăn', congDung: 'Chống viêm (chống chỉ định với BN viêm dạ dày)' },
  { id: 4, tenThuoc: 'Kamistad Gel 10g', donVi: 'Tuýp', luongDung: '', congDung: 'Giảm đau do nhiệt miệng, vết loét' },
  { id: 5, tenThuoc: 'Rodogyl 750 000 UI', donVi: 'Viên', luongDung: 'Ngày uống 4 viên 2 lần sáng, chiều', congDung: 'Điều trị nhiễm trùng răng miệng (không dùng cho trẻ dưới 6 tuổi, phụ nữ cho con bú)' },
  { id: 6, tenThuoc: 'Zidocin DHG', donVi: 'Viên', luongDung: 'Ngày uống 4 viên 2 lần sáng, chiều', congDung: 'Điều trị nhiễm trùng răng miệng (giống Rodogyl)' },
  { id: 7, tenThuoc: 'Vitamin C 100mg', donVi: 'Viên', luongDung: 'Ngày uống 5-10 viên sau bữa ăn; trẻ em uống ít hơn', congDung: 'Chống chảy máu chân răng (chống chỉ định BN sỏi thận, tan huyết)' },
  { id: 8, tenThuoc: 'Vitamin E 400', donVi: 'Viên', luongDung: 'Ngày uống 1 viên', congDung: '' },
  { id: 9, tenThuoc: 'Lysozyme', donVi: 'Viên', luongDung: 'Ngày uống 2 viên, mỗi lần một viên', congDung: 'Nhóm giảm đau, hạ sốt, kháng viêm, kháng virut (có thể dùng cho BN gut)' },
  { id: 10, tenThuoc: 'Dung dịch Betadine', donVi: 'Lọ', luongDung: 'Ngày súc miệng 2-3 lần sau đánh răng', congDung: 'Chống hôi miệng' },
  { id: 11, tenThuoc: 'Kamistad-Gel', donVi: 'typ', luongDung: 'Ngày bôi 2 lần', congDung: 'Chống chảy máu chân răng, giảm đau' },
  { id: 12, tenThuoc: 'Nước súc miệng chlohexidine 0,12%', donVi: 'Lọ', luongDung: 'Ngày xúc miệng 2 lần (súc miệng)', congDung: '' },
  { id: 13, tenThuoc: 'Metrogyl denta gel', donVi: 'Typ', luongDung: 'Ngày 1-2 lần', congDung: 'Bôi' },
  { id: 14, tenThuoc: 'Paracetamol 500mg', donVi: 'Viên', luongDung: 'Ngày uống 2-4 viên chia 2 lần', congDung: 'Giảm đau do hạ sốt' },
  { id: 15, tenThuoc: 'Efferalgan 500mg', donVi: 'Viên', luongDung: 'Uống ngày 1-2 viên khi đau hoặc sốt', congDung: 'Giảm đau, hạ sốt' },
  { id: 16, tenThuoc: 'Cephalexin 500 mg', donVi: 'Viên', luongDung: 'Uống 1-2 viên/lần, ngày uống 2-3 lần xa bữa ăn', congDung: 'Diệt khuẩn' },
  { id: 17, tenThuoc: 'Dung dịch Sindolor', donVi: 'Lọ', luongDung: 'Ngày chấm chân răng 2 lần', congDung: 'Chống viêm, làm xe niêm mạc miệng' },
  { id: 18, tenThuoc: 'Amoxicillin500mg', donVi: 'Viên', luongDung: 'Liều lượng ngày uống 4 viên chia 2 lần sau ăn no', congDung: 'Diệt khuẩn' },
  { id: 19, tenThuoc: 'Klion 0,25g', donVi: 'Viên', luongDung: 'Ngày uống 4 viên chia 2 lần', congDung: 'Diệt khuẩn yếm khí' },
  { id: 20, tenThuoc: 'nước súc miệng chlohexidine 0,12%', donVi: 'lọ', luongDung: 'ngày súc miệng 2-3 lần sau ăn', congDung: '' },
  { id: 21, tenThuoc: 'Augmentin 625mg', donVi: 'viên nén', luongDung: 'Ngày uống 2 lần, mỗi lần 1 viên', congDung: '' },
  { id: 22, tenThuoc: 'Medrol 16mg', donVi: 'viên', luongDung: 'uống 1 viên duy nhất vào buổi sáng', congDung: '' },
]

const INITIAL_TEMPLATES: PrescriptionTemplate[] = [
  {
    id: 1, tenMau: 'MẪU NHỔ RĂNG',
    items: [
      { tenThuoc: 'Augmentin 625mg', soLuong: 14, huongDanSuDung: 'Ngày uống 2 lần, mỗi lần 1 viên' },
      { tenThuoc: 'Efferalgan 500mg', soLuong: 4, huongDanSuDung: 'Uống ngày 1-2 viên khi đau hoặc sốt' },
      { tenThuoc: 'nước súc miệng chlohexidine 0,12%', soLuong: 2, huongDanSuDung: 'ngày súc miệng 2-3 lần sau ăn' },
    ],
  },
  {
    id: 2, tenMau: 'mẫu mài răng',
    items: [],
  },
  {
    id: 3, tenMau: 'Chữa tủy',
    items: [],
  },
  {
    id: 4, tenMau: 'Lắp răng',
    items: [],
  },
  {
    id: 5, tenMau: 'điều trị viêm lợi',
    items: [
      { tenThuoc: 'Alphachoay', soLuong: 20, huongDanSuDung: 'Ngày uống 4 viên chia 2 lần (sau ăn)' },
      { tenThuoc: 'Efferalgan 500mg', soLuong: 5, huongDanSuDung: 'Uống ngày 1-2 viên khi đau hoặc sốt' },
      { tenThuoc: 'Dorogyne', soLuong: 20, huongDanSuDung: 'Ngày uống 4 chia 2 lần sáng tối sau ăn' },
    ],
  },
]

type MedicineForm = { tenThuoc: string; donVi: string; luongDung: string; congDung: string }
const EMPTY_MED_FORM: MedicineForm = { tenThuoc: '', donVi: '', luongDung: '', congDung: '' }

export function CatalogMedicinesView() {
  const [medicines, setMedicines] = useState<Medicine[]>(INITIAL_MEDICINES)
  const [templates, setTemplates] = useState<PrescriptionTemplate[]>(INITIAL_TEMPLATES)
  const [selectedMedId, setSelectedMedId] = useState<number | null>(null)
  const [selectedTplId, setSelectedTplId] = useState<number | null>(INITIAL_TEMPLATES[0].id)
  const [medSearch, setMedSearch] = useState('')

  // Add/edit medicine dialog
  const [medDialogOpen, setMedDialogOpen] = useState(false)
  const [editingMedId, setEditingMedId] = useState<number | null>(null)
  const [medForm, setMedForm] = useState<MedicineForm>(EMPTY_MED_FORM)

  // Add template dialog
  const [tplDialogOpen, setTplDialogOpen] = useState(false)
  const [newTplName, setNewTplName] = useState('')

  const filteredMeds = medicines.filter(m =>
    m.tenThuoc.toLowerCase().includes(medSearch.toLowerCase())
  )
  const selectedTemplate = templates.find(t => t.id === selectedTplId)

  const setMF = <K extends keyof MedicineForm>(k: K, v: MedicineForm[K]) => setMedForm(f => ({ ...f, [k]: v }))

  const openAddMedicine = () => {
    setEditingMedId(null)
    setMedForm(EMPTY_MED_FORM)
    setMedDialogOpen(true)
  }

  const openEditMedicine = () => {
    const m = medicines.find(x => x.id === selectedMedId)
    if (!m) return
    setEditingMedId(m.id)
    setMedForm({ tenThuoc: m.tenThuoc, donVi: m.donVi, luongDung: m.luongDung, congDung: m.congDung })
    setMedDialogOpen(true)
  }

  const saveMedicine = () => {
    if (!medForm.tenThuoc.trim()) return
    if (editingMedId) {
      setMedicines(prev => prev.map(m => m.id === editingMedId ? { ...m, ...medForm } : m))
    } else {
      const id = Math.max(0, ...medicines.map(m => m.id)) + 1
      setMedicines(prev => [...prev, { id, ...medForm }])
      setSelectedMedId(id)
    }
    setMedDialogOpen(false)
  }

  const deleteMedicine = () => {
    if (!selectedMedId) return
    setMedicines(prev => prev.filter(m => m.id !== selectedMedId))
    setSelectedMedId(null)
  }

  const addTemplate = () => {
    if (!newTplName.trim()) return
    const id = Math.max(0, ...templates.map(t => t.id)) + 1
    setTemplates(prev => [...prev, { id, tenMau: newTplName.trim(), items: [] }])
    setSelectedTplId(id)
    setNewTplName('')
    setTplDialogOpen(false)
  }

  return (
    <div className="h-full flex flex-col relative">
      <div className="bg-teal-600 px-4 py-2 text-white text-sm font-bold uppercase tracking-wide text-center">
        Mẫu đơn thuốc và danh mục thuốc
      </div>
      <div className="flex-1 flex overflow-hidden">
        {/* Left: Templates */}
        <div className="w-56 border-r flex flex-col bg-white">
          <div className="px-3 py-2 bg-slate-100 border-b text-xs font-bold text-slate-600 uppercase">
            Tên mẫu đơn thuốc
          </div>
          <div className="px-2 py-1.5 border-b flex gap-1">
            <Button size="sm" variant="outline" className="h-6 text-[11px] gap-1 flex-1" onClick={() => { setNewTplName(''); setTplDialogOpen(true) }}>
              <Plus className="h-3 w-3" /> Thêm
            </Button>
            <Button size="sm" variant="outline" className="h-6 text-[11px] gap-1 flex-1"
              disabled={!selectedTplId}
              onClick={() => selectedTplId && setTemplates(t => t.filter(x => x.id !== selectedTplId))}>
              <Trash2 className="h-3 w-3 text-red-500" /> Xóa
            </Button>
          </div>
          <div className="flex-1 overflow-y-auto">
            {templates.map((t, i) => (
              <div
                key={t.id}
                onClick={() => setSelectedTplId(t.id)}
                className={cn(
                  'flex items-center gap-2 px-3 py-2 border-b text-xs cursor-pointer',
                  selectedTplId === t.id ? 'bg-teal-100 text-teal-800 font-semibold' : 'hover:bg-slate-50 text-slate-700',
                )}
              >
                <span className="text-slate-400 w-4 font-mono">{i + 1}</span>
                <span className="flex-1 truncate">{t.tenMau}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Center: Medicine list */}
        <div className="flex-1 flex flex-col border-r">
          <div className="px-3 py-2 bg-slate-100 border-b text-xs font-bold text-slate-600 uppercase">
            Tên thuốc
          </div>
          <div className="bg-white border-b px-2 py-1.5 flex gap-1.5">
            <Input
              value={medSearch}
              onChange={e => setMedSearch(e.target.value)}
              placeholder="Tìm thuốc..."
              className="h-6 text-xs flex-1"
            />
            <Button size="sm" variant="outline" className="h-6 px-2" onClick={openAddMedicine} title="Thêm thuốc">
              <Plus className="h-3 w-3" />
            </Button>
            <Button size="sm" variant="outline" className="h-6 px-2" disabled={!selectedMedId} onClick={openEditMedicine} title="Sửa thuốc">
              <Pencil className="h-3 w-3" />
            </Button>
            <Button size="sm" variant="outline" className="h-6 px-2 text-red-500" disabled={!selectedMedId} onClick={deleteMedicine} title="Xóa thuốc">
              <Trash2 className="h-3 w-3" />
            </Button>
            <Button size="sm" variant="outline" className="h-6 px-2" onClick={() => { setMedicines(INITIAL_MEDICINES); setSelectedMedId(null) }} title="Làm mới">
              <RefreshCw className="h-3 w-3" />
            </Button>
          </div>
          <div className="flex-1 overflow-auto">
            <table className="w-full text-xs">
              <thead className="sticky top-0 bg-slate-100 border-b z-10">
                <tr>
                  <th className="text-left px-3 py-2 font-semibold text-slate-600">Tên thuốc</th>
                  <th className="text-left px-3 py-2 font-semibold text-slate-600 w-16">Đơn vị</th>
                  <th className="text-left px-3 py-2 font-semibold text-slate-600 w-40">Lượng dùng</th>
                  <th className="text-left px-3 py-2 font-semibold text-slate-600">Công dụng thuốc</th>
                </tr>
              </thead>
              <tbody>
                {filteredMeds.map((m) => (
                  <tr
                    key={m.id}
                    onClick={() => setSelectedMedId(m.id)}
                    className={cn(
                      'border-b cursor-pointer',
                      selectedMedId === m.id ? 'bg-teal-50' : 'hover:bg-slate-50',
                    )}
                  >
                    <td className="px-3 py-2 font-medium text-slate-700 truncate max-w-[160px]">{m.tenThuoc}</td>
                    <td className="px-3 py-2 text-slate-500">{m.donVi}</td>
                    <td className="px-3 py-2 text-slate-500 truncate max-w-[120px]">{m.luongDung}</td>
                    <td className="px-3 py-2 text-slate-500 truncate max-w-[180px]">{m.congDung}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Bottom: Template detail */}
      {selectedTemplate && (
        <div className="h-40 border-t bg-white flex flex-col shrink-0">
          <div className="px-4 py-1.5 bg-slate-100 border-b text-xs font-bold text-slate-600 uppercase">
            Chi tiết mẫu đơn thuốc: <span className="text-teal-700">{selectedTemplate.tenMau}</span>
          </div>
          <div className="flex-1 overflow-auto">
            <table className="w-full text-xs">
              <thead className="sticky top-0 bg-slate-50 border-b">
                <tr>
                  <th className="text-left px-4 py-2 font-semibold text-slate-600">Tên thuốc</th>
                  <th className="text-right px-3 py-2 font-semibold text-slate-600 w-24">Số lượng</th>
                  <th className="text-left px-3 py-2 font-semibold text-slate-600">Hướng dẫn sử dụng</th>
                </tr>
              </thead>
              <tbody>
                {selectedTemplate.items.length === 0 ? (
                  <tr><td colSpan={3} className="px-4 py-4 text-center text-slate-400">Chưa có thuốc trong mẫu này</td></tr>
                ) : selectedTemplate.items.map((item, i) => (
                  <tr key={i} className="border-b hover:bg-slate-50">
                    <td className="px-4 py-2 font-medium text-slate-700">{item.tenThuoc}</td>
                    <td className="px-3 py-2 text-right text-slate-700">{item.soLuong}</td>
                    <td className="px-3 py-2 text-slate-500">{item.huongDanSuDung}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Add / Edit medicine dialog */}
      {medDialogOpen && (
        <div className="absolute inset-0 z-50 flex items-start justify-center overflow-y-auto py-4 bg-black/40">
          <div className="bg-white rounded shadow-xl w-[28rem] flex flex-col">
            <div className="bg-teal-600 px-4 py-2.5 rounded-t flex items-center justify-between">
              <span className="text-white text-sm font-bold uppercase tracking-wide">
                {editingMedId ? 'Cập nhật thuốc' : 'Thêm thuốc mới'}
              </span>
              <button onClick={() => setMedDialogOpen(false)} className="text-teal-200 hover:text-white">
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="p-4 flex flex-col gap-3">
              <div className="flex flex-col gap-1">
                <label className="text-xs font-semibold text-slate-600">Tên thuốc <span className="text-red-500">*</span></label>
                <Input value={medForm.tenThuoc} onChange={e => setMF('tenThuoc', e.target.value)} className="h-8 text-sm" placeholder="Nhập tên thuốc" autoFocus />
              </div>
              <div className="flex flex-col gap-1">
                <label className="text-xs font-semibold text-slate-600">Đơn vị</label>
                <Input value={medForm.donVi} onChange={e => setMF('donVi', e.target.value)} className="h-8 text-sm" placeholder="Viên, Tuýp, Lọ..." />
              </div>
              <div className="flex flex-col gap-1">
                <label className="text-xs font-semibold text-slate-600">Lượng dùng</label>
                <Input value={medForm.luongDung} onChange={e => setMF('luongDung', e.target.value)} className="h-8 text-sm" placeholder="Ngày uống 2 lần, mỗi lần 1 viên..." />
              </div>
              <div className="flex flex-col gap-1">
                <label className="text-xs font-semibold text-slate-600">Công dụng</label>
                <Input value={medForm.congDung} onChange={e => setMF('congDung', e.target.value)} className="h-8 text-sm" placeholder="Kháng sinh, giảm đau..." />
              </div>
            </div>
            <div className="border-t px-4 py-3 flex justify-end gap-2 bg-slate-50 rounded-b">
              <Button size="sm" className="h-8 bg-teal-600 hover:bg-teal-700 text-xs gap-1" onClick={saveMedicine} disabled={!medForm.tenThuoc.trim()}>
                <Save className="h-3.5 w-3.5" /> Lưu
              </Button>
              <Button size="sm" variant="outline" className="h-8 text-xs gap-1" onClick={() => setMedDialogOpen(false)}>
                <X className="h-3.5 w-3.5" /> Đóng lại
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Add template dialog */}
      {tplDialogOpen && (
        <div className="absolute inset-0 z-50 flex items-start justify-center overflow-y-auto py-4 bg-black/40">
          <div className="bg-white rounded shadow-xl w-96 flex flex-col">
            <div className="bg-teal-600 px-4 py-2.5 rounded-t flex items-center justify-between">
              <span className="text-white text-sm font-bold uppercase tracking-wide">Thêm mẫu đơn thuốc</span>
              <button onClick={() => setTplDialogOpen(false)} className="text-teal-200 hover:text-white">
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="p-4 flex flex-col gap-1">
              <label className="text-xs font-semibold text-slate-600">Tên mẫu đơn thuốc <span className="text-red-500">*</span></label>
              <Input
                value={newTplName}
                onChange={e => setNewTplName(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && addTemplate()}
                className="h-8 text-sm"
                placeholder="Ví dụ: Mẫu nhổ răng..."
                autoFocus
              />
            </div>
            <div className="border-t px-4 py-3 flex justify-end gap-2 bg-slate-50 rounded-b">
              <Button size="sm" className="h-8 bg-teal-600 hover:bg-teal-700 text-xs gap-1" onClick={addTemplate} disabled={!newTplName.trim()}>
                <Save className="h-3.5 w-3.5" /> Lưu
              </Button>
              <Button size="sm" variant="outline" className="h-8 text-xs gap-1" onClick={() => setTplDialogOpen(false)}>
                <X className="h-3.5 w-3.5" /> Đóng lại
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

// ─── Patient Advice ───────────────────────────────────────────────────────────

const INITIAL_ADVICE = [
  'kiêng uống rượu bia trong thời gian dùng thuốc',
  'lời dặn nhổ răng- không súc miệng mạnh, không chip, khạc nhỏ mạnh trong ngày đầu tiên- ăn đồ mềm...',
  'Cắn chặt gòn 1h sau khi nhổ răng.. Tuyệt đối không súc nước muối trong vòng 1 tuần',
]

export function CatalogAdviceView() {
  const [items, setItems] = useState(INITIAL_ADVICE)
  const [selected, setSelected] = useState<number | null>(null)
  const [newText, setNewText] = useState('')
  const [showAdd, setShowAdd] = useState(false)

  const add = () => {
    if (!newText.trim()) return
    setItems([...items, newText.trim()])
    setNewText('')
    setShowAdd(false)
  }

  return (
    <div className="h-full flex flex-col">
      <div className="bg-teal-600 px-4 py-2 text-white text-sm font-bold uppercase tracking-wide text-center">
        Danh mục lời dặn trong đơn thuốc
      </div>
      <div className="bg-white border-b px-3 py-1.5 flex items-center gap-2">
        <span className="text-xs text-slate-500">Lời dặn:</span>
        <Input
          value={newText}
          onChange={e => setNewText(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && add()}
          placeholder="Nhập lời dặn mới..."
          className="h-7 text-xs flex-1 max-w-xl"
        />
        <Button size="sm" variant="outline" className="h-7 gap-1 text-xs" onClick={() => setShowAdd(v => !v)}>
          <Plus className="h-3.5 w-3.5 text-teal-600" /> Thêm
        </Button>
        <Button size="sm" variant="outline" className="h-7 gap-1 text-xs" onClick={() => setItems(p => p.map((v, i) => i === selected ? newText : v))}>
          <Save className="h-3.5 w-3.5" /> Lưu
        </Button>
        <Button size="sm" variant="outline" className="h-7 gap-1 text-xs text-red-600" disabled={selected === null}
          onClick={() => { setItems(p => p.filter((_, i) => i !== selected)); setSelected(null) }}>
          <Trash2 className="h-3.5 w-3.5" /> Xóa
        </Button>
        <Button size="sm" variant="ghost" className="h-7 px-2"><RefreshCw className="h-3.5 w-3.5" /></Button>
      </div>
      <div className="flex-1 overflow-auto bg-white">
        <table className="w-full text-xs">
          <thead className="sticky top-0 bg-slate-100 border-b z-10">
            <tr>
              <th className="text-left px-4 py-2.5 font-semibold text-slate-600 w-12">#</th>
              <th className="text-left px-3 py-2.5 font-semibold text-slate-600">Nội dung lời dặn</th>
            </tr>
          </thead>
          <tbody>
            {items.map((item, i) => (
              <tr
                key={i}
                onClick={() => { setSelected(i); setNewText(item) }}
                className={cn(
                  'border-b cursor-pointer',
                  selected === i ? 'bg-teal-50' : 'hover:bg-slate-50',
                )}
              >
                <td className="px-4 py-2.5 text-slate-400 font-mono">{i + 1}</td>
                <td className="px-3 py-2.5 text-slate-700">{item}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

// ─── Simple list catalog (revenue/expense/customer sources) ───────────────────

function SimpleListView({
  title, colorClass, items, setItems,
}: {
  title: string
  colorClass: string
  items: string[]
  setItems: (v: string[]) => void
}) {
  const [selected, setSelected] = useState<number | null>(null)
  const [newText, setNewText] = useState('')

  const add = () => {
    if (!newText.trim()) return
    setItems([...items, newText.trim()])
    setNewText('')
  }

  const remove = () => {
    if (selected === null) return
    setItems(items.filter((_, i) => i !== selected))
    setSelected(null)
  }

  return (
    <div className="h-full flex flex-col">
      <div className={cn('px-4 py-2 text-white text-sm font-bold uppercase tracking-wide text-center', colorClass)}>
        {title}
      </div>
      <div className="bg-white border-b px-3 py-1.5 flex items-center gap-2">
        <Input
          value={newText}
          onChange={e => setNewText(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && add()}
          placeholder="Nhập tên..."
          className="h-7 text-xs w-64"
        />
        <Button size="sm" variant="outline" className="h-7 gap-1 text-xs" onClick={add}>
          <Plus className="h-3.5 w-3.5 text-teal-600" /> Thêm
        </Button>
        <Button size="sm" variant="outline" className="h-7 gap-1 text-xs" onClick={() => {}}>
          <Pencil className="h-3.5 w-3.5" /> Sửa
        </Button>
        <Button size="sm" variant="outline" className="h-7 gap-1 text-xs" onClick={() => {}}>
          <Save className="h-3.5 w-3.5" /> Lưu
        </Button>
        <Button size="sm" variant="outline" className="h-7 gap-1 text-xs text-red-600" disabled={selected === null} onClick={remove}>
          <Trash2 className="h-3.5 w-3.5" /> Xóa
        </Button>
        <Button size="sm" variant="ghost" className="h-7 px-2"><RefreshCw className="h-3.5 w-3.5" /></Button>
      </div>
      <div className="flex-1 overflow-auto bg-white max-w-2xl">
        <table className="w-full text-xs">
          <thead className="sticky top-0 bg-slate-100 border-b z-10">
            <tr>
              <th className="text-left px-4 py-2.5 font-semibold text-slate-600 w-12">#</th>
              <th className="text-left px-3 py-2.5 font-semibold text-slate-600">Tên</th>
            </tr>
          </thead>
          <tbody>
            {items.map((item, i) => (
              <tr
                key={i}
                onClick={() => { setSelected(i); setNewText(item) }}
                className={cn(
                  'border-b cursor-pointer',
                  selected === i ? 'bg-teal-50' : 'hover:bg-slate-50',
                )}
              >
                <td className="px-4 py-2.5 text-slate-400 font-mono">{i + 1}</td>
                <td className="px-3 py-2.5 text-slate-700">{item}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

// ─── Promotions ───────────────────────────────────────────────────────────────

type Promotion = {
  id: number; tenChuongTrinh: string; tuNgay: string; denNgay: string
  phanTramGiamGia: number; thuThuat: string[]
}

export function CatalogPromotionsView() {
  const [promotions, setPromotions] = useState<Promotion[]>([])
  const [selected, setSelected] = useState<number | null>(null)

  const allProcedures = INITIAL_GROUPS.flatMap(g => g.procedures.map(p => p.tenThuThuat))

  return (
    <div className="h-full flex flex-col">
      <div className="bg-teal-600 px-4 py-2 text-white text-sm font-bold uppercase tracking-wide text-center">
        Khuyến mãi theo thủ thuật
      </div>
      <CrudToolbar hasSelection={!!selected} onAdd={() => {
        const id = Date.now()
        setPromotions(p => [...p, {
          id, tenChuongTrinh: 'Chương trình mới',
          tuNgay: new Date().toISOString().slice(0, 10),
          denNgay: new Date().toISOString().slice(0, 10),
          phanTramGiamGia: 0, thuThuat: [],
        }])
        setSelected(id)
      }} />
      <div className="flex-1 overflow-auto bg-white">
        {promotions.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-slate-400 gap-2">
            <Tag className="h-10 w-10 opacity-20" />
            <p className="text-sm">Chưa có chương trình khuyến mãi. Nhấn &quot;Thêm&quot; để tạo.</p>
          </div>
        ) : (
          <table className="w-full text-xs">
            <thead className="sticky top-0 bg-slate-100 border-b z-10">
              <tr>
                <th className="text-left px-4 py-2.5 font-semibold text-slate-600">Tên thủ thuật</th>
                <th className="text-center px-3 py-2.5 font-semibold text-slate-600 w-28">Từ ngày</th>
                <th className="text-center px-3 py-2.5 font-semibold text-slate-600 w-28">Đến ngày</th>
                <th className="text-right px-3 py-2.5 font-semibold text-slate-600 w-32">Phần trăm giảm giá</th>
                <th className="text-center px-3 py-2.5 font-semibold text-slate-600 w-16">Sử dụng</th>
              </tr>
            </thead>
            <tbody>
              {promotions.map((p) => (
                <tr key={p.id} onClick={() => setSelected(p.id)}
                  className={cn('border-b cursor-pointer', selected === p.id ? 'bg-teal-50' : 'hover:bg-slate-50')}>
                  <td className="px-4 py-2.5 text-slate-700">{p.tenChuongTrinh}</td>
                  <td className="px-3 py-2.5 text-center text-slate-500">{p.tuNgay}</td>
                  <td className="px-3 py-2.5 text-center text-slate-500">{p.denNgay}</td>
                  <td className="px-3 py-2.5 text-right text-slate-700">{p.phanTramGiamGia}%</td>
                  <td className="px-3 py-2.5 text-center">
                    <input type="checkbox" className="accent-teal-600" />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
      {/* Suppress unused variable warning */}
      <div className="hidden">{allProcedures.length}</div>
    </div>
  )
}

// ─── Standalone SimpleListView wrappers ──────────────────────────────────────

export function CatalogRevenueCatsView() {
  const [items, setItems] = useState([
    'THU BÁN PHẾ LIỆU',
    'Thu khác',
  ])
  return (
    <SimpleListView
      title="Danh mục khoản thu khác"
      colorClass="bg-teal-600"
      items={items}
      setItems={setItems}
    />
  )
}

export function CatalogExpenseCatsView() {
  const [items, setItems] = useState([
    'Tiền điện', 'Tiền Lương', 'Tiền văn phòng phẩm', 'Tiền xương',
    'Chi quảng cáo', 'Chi trả tiền nhà', 'Chi phòng khám',
    'mua thuốc', 'vật liệu nha khoa', 'bàn giao tiền pk', 'Ứng lương',
  ])
  return (
    <SimpleListView
      title="Danh mục khoản chi khác"
      colorClass="bg-teal-600"
      items={items}
      setItems={setItems}
    />
  )
}

export function CatalogCustomerSourcesView() {
  const [items, setItems] = useState([
    'Facebook', 'Công cụ tìm kiếm', 'Khác', 'Người thân, bạn bè', 'Website', 'Diễn đàn',
  ])
  return (
    <SimpleListView
      title="Nguồn khách hàng biết đến phòng khám"
      colorClass="bg-teal-600"
      items={items}
      setItems={setItems}
    />
  )
}

// ─── Main CatalogView ─────────────────────────────────────────────────────────

export function CatalogView() {
  const [activeTab, setActiveTab] = useState<CatalogTab>('treatment-groups')

  const [revenueCats, setRevenueCats] = useState([
    'THU BÁN PHẾ LIỆU',
    'Thu khác',
  ])
  const [expenseCats, setExpenseCats] = useState([
    'Tiền điện', 'Tiền Lương', 'Tiền văn phòng phẩm', 'Tiền xương',
    'Chi quảng cáo', 'Chi trả tiền nhà', 'Chi phòng khám',
    'mua thuốc', 'vật liệu nha khoa', 'bàn giao tiền pk', 'Ứng lương',
  ])
  const [customerSources, setCustomerSources] = useState([
    'Facebook', 'Công cụ tìm kiếm', 'Khác', 'Người thân, bạn bè', 'Website', 'Diễn đàn',
  ])

  return (
    <div className="h-full flex flex-col">
      {/* Internal tab bar */}
      <div className="bg-white border-b flex items-center gap-0 px-3 pt-2 overflow-x-auto scrollbar-none shrink-0">
        {TABS.map((t) => (
          <button
            key={t.id}
            onClick={() => setActiveTab(t.id)}
            className={[
              'flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-t border border-b-0 mr-0.5 transition-colors whitespace-nowrap shrink-0',
              activeTab === t.id
                ? 'bg-teal-50 border-teal-300 text-teal-700'
                : 'bg-slate-100 border-slate-200 text-slate-500 hover:bg-white hover:text-slate-700',
            ].join(' ')}
          >
            <t.icon className="h-3.5 w-3.5" />
            {t.label}
          </button>
        ))}
      </div>

      {/* Tab content */}
      <div className="flex-1 overflow-hidden">
        {activeTab === 'treatment-groups' && <CatalogTreatmentGroupsView />}
        {activeTab === 'materials' && <CatalogMaterialsView />}
        {activeTab === 'suppliers' && <CatalogSuppliersView />}
        {activeTab === 'medicines' && <CatalogMedicinesView />}
        {activeTab === 'advice' && <CatalogAdviceView />}
        {activeTab === 'revenue-cats' && (
          <SimpleListView
            title="Danh mục khoản thu khác"
            colorClass="bg-teal-600"
            items={revenueCats}
            setItems={setRevenueCats}
          />
        )}
        {activeTab === 'expense-cats' && (
          <SimpleListView
            title="Danh mục khoản chi khác"
            colorClass="bg-teal-600"
            items={expenseCats}
            setItems={setExpenseCats}
          />
        )}
        {activeTab === 'promotions' && <CatalogPromotionsView />}
        {activeTab === 'customer-sources' && (
          <SimpleListView
            title="Nguồn khách hàng biết đến phòng khám"
            colorClass="bg-teal-600"
            items={customerSources}
            setItems={setCustomerSources}
          />
        )}
      </div>
    </div>
  )
}
