'use client'

import { useState, useCallback } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Loader2, Search, Users, Phone, Mail, Briefcase, Calendar, Pencil, Check, X } from 'lucide-react'
import { format } from 'date-fns'
import { hrApi } from '@/lib/api'
import type { EmployeeItem, LeaveItem } from '@/types/hr'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'
import { cn } from '@/lib/utils'

const fmt = (n: number) =>
  new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(n)

const VAI_TRO_COLORS: Record<string, string> = {
  admin: 'bg-red-100 text-red-700',
  bacsi: 'bg-blue-100 text-blue-700',
  letan: 'bg-green-100 text-green-700',
  ketoan: 'bg-amber-100 text-amber-700',
  kithuat: 'bg-purple-100 text-purple-700',
}

const LEAVE_COLORS: Record<string, string> = {
  ChoDuyet: 'bg-amber-100 text-amber-700 border-amber-200',
  DaDuyet: 'bg-green-100 text-green-700 border-green-200',
  TuChoi: 'bg-red-100 text-red-700 border-red-200',
}

const LOAI_PHEP: Record<string, string> = {
  PhepNam: 'Phép năm',
  PhepBenh: 'Phép bệnh',
  KhongLuong: 'Không lương',
}

function SalaryEditRow({
  label, value, field, maNV, onSaved,
}: {
  label: string
  value: number
  field: 'luongCoBan' | 'phanTramHoaHong'
  maNV: string
  onSaved: () => void
}) {
  const [editing, setEditing] = useState(false)
  const [val, setVal] = useState(String(value))
  const qc = useQueryClient()

  const mutation = useMutation({
    mutationFn: (v: number) => hrApi.updateEmployee(maNV, { [field]: v }),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['hr-employee', maNV] }); onSaved(); setEditing(false) },
  })

  if (!editing) {
    return (
      <div className="flex items-center justify-between py-1.5 border-b last:border-0">
        <span className="text-xs text-slate-500">{label}</span>
        <button
          onClick={() => { setVal(String(value)); setEditing(true) }}
          className="group flex items-center gap-1 text-xs font-semibold text-slate-800 hover:text-blue-600"
        >
          {field === 'luongCoBan' ? fmt(value) : `${value}%`}
          <Pencil className="h-3 w-3 opacity-0 group-hover:opacity-100 text-blue-400" />
        </button>
      </div>
    )
  }

  return (
    <div className="flex items-center justify-between py-1.5 border-b last:border-0 gap-2">
      <span className="text-xs text-slate-500">{label}</span>
      <div className="flex items-center gap-1">
        <input
          type="number"
          min={0}
          step={field === 'luongCoBan' ? 100000 : 1}
          value={val}
          onChange={(e) => setVal(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') mutation.mutate(Number(val))
            if (e.key === 'Escape') setEditing(false)
          }}
          className="w-28 h-6 text-xs text-right border border-blue-300 rounded px-1 focus:outline-none focus:ring-1 focus:ring-blue-400"
          autoFocus
        />
        <button onClick={() => mutation.mutate(Number(val))} disabled={mutation.isPending}
          className="text-green-600 hover:text-green-700"><Check className="h-3.5 w-3.5" /></button>
        <button onClick={() => setEditing(false)} className="text-slate-400 hover:text-slate-600">
          <X className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  )
}

export function StaffDirectory() {
  const qc = useQueryClient()
  const [search, setSearch] = useState('')
  const [applied, setApplied] = useState('')
  const [page, setPage] = useState(1)
  const [selected, setSelected] = useState<EmployeeItem | null>(null)

  const { data, isLoading } = useQuery({
    queryKey: ['hr-employees', applied, page],
    queryFn: () => hrApi.listEmployees({ q: applied || undefined, page }),
  })

  const { data: detail } = useQuery({
    queryKey: ['hr-employee', selected?.maNV],
    queryFn: () => hrApi.getEmployee(selected!.maNV),
    enabled: !!selected,
  })

  const applySearch = useCallback(() => {
    setApplied(search.trim())
    setPage(1)
  }, [search])

  const LIMIT = 20
  const totalPages = data ? Math.ceil(data.total / LIMIT) : 1

  return (
    <div className="h-full flex flex-col">
      {/* Toolbar */}
      <div className="bg-white border-b px-3 py-2 flex items-center gap-2">
        <div className="flex items-center gap-1.5 flex-1 max-w-xs">
          <Input
            placeholder="Tìm nhân viên..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && applySearch()}
            className="h-7 text-xs"
          />
          <Button size="sm" onClick={applySearch} className="h-7 px-2">
            <Search className="h-3.5 w-3.5" />
          </Button>
        </div>
        <span className="text-[10px] text-slate-400 ml-auto">{data?.total ?? 0} nhân viên</span>
      </div>

      {/* Table */}
      <div className="flex-1 overflow-auto">
        {isLoading ? (
          <div className="flex items-center justify-center h-32 text-slate-400">
            <Loader2 className="h-5 w-5 animate-spin mr-2" /><span className="text-sm">Đang tải...</span>
          </div>
        ) : !data?.items.length ? (
          <div className="flex flex-col items-center justify-center h-32 text-slate-400 gap-2">
            <Users className="h-8 w-8 opacity-20" /><p className="text-sm">Không có nhân viên nào</p>
          </div>
        ) : (
          <table className="w-full text-xs">
            <thead className="sticky top-0 bg-slate-100 border-b z-10">
              <tr>
                <th className="text-left px-4 py-2.5 font-semibold text-slate-600 w-20">Mã NV</th>
                <th className="text-left px-3 py-2.5 font-semibold text-slate-600">Họ tên</th>
                <th className="text-left px-3 py-2.5 font-semibold text-slate-600 w-28">Chức vụ</th>
                <th className="text-center px-3 py-2.5 font-semibold text-slate-600 w-24">Vai trò</th>
                <th className="text-left px-3 py-2.5 font-semibold text-slate-600 w-28">Điện thoại</th>
                <th className="text-right px-3 py-2.5 font-semibold text-slate-600 w-32">Lương cơ bản</th>
                <th className="text-center px-3 py-2.5 font-semibold text-slate-600 w-20">Hoa hồng</th>
              </tr>
            </thead>
            <tbody>
              {data.items.map((nv) => (
                <tr
                  key={nv.maNV}
                  onClick={() => setSelected(nv)}
                  className="border-b hover:bg-blue-50 cursor-pointer transition-colors"
                >
                  <td className="px-4 py-2.5 font-mono text-slate-500">{nv.maNV}</td>
                  <td className="px-3 py-2.5 font-medium text-slate-800">{nv.hoTen}</td>
                  <td className="px-3 py-2.5 text-slate-600">{nv.chucVu}</td>
                  <td className="px-3 py-2.5 text-center">
                    {nv.taiKhoan?.vaiTro && (
                      <span className={cn(
                        'text-[9px] px-1.5 py-px rounded-full font-medium',
                        VAI_TRO_COLORS[nv.taiKhoan.vaiTro] ?? 'bg-slate-100 text-slate-600',
                      )}>
                        {nv.taiKhoan.vaiTro}
                      </span>
                    )}
                  </td>
                  <td className="px-3 py-2.5 text-slate-500">{nv.soDienThoai ?? '—'}</td>
                  <td className="px-3 py-2.5 text-right font-semibold text-slate-700">
                    {nv.luongCoBan ? fmt(nv.luongCoBan) : <span className="text-slate-300">—</span>}
                  </td>
                  <td className="px-3 py-2.5 text-center">
                    {nv.phanTramHoaHong > 0 ? (
                      <Badge variant="outline" className="text-[10px] text-blue-600 border-blue-200">
                        {nv.phanTramHoaHong}%
                      </Badge>
                    ) : <span className="text-slate-300">—</span>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Pagination */}
      {data && data.total > LIMIT && (
        <div className="border-t bg-white px-4 py-2 flex items-center justify-between">
          <span className="text-xs text-slate-500">Trang {page}/{totalPages}</span>
          <div className="flex gap-1">
            <Button size="sm" variant="outline" className="h-6 px-2 text-xs"
              disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>← Trước</Button>
            <Button size="sm" variant="outline" className="h-6 px-2 text-xs"
              disabled={page >= totalPages} onClick={() => setPage((p) => p + 1)}>Tiếp →</Button>
          </div>
        </div>
      )}

      {/* Detail dialog */}
      <Dialog open={!!selected} onOpenChange={(open) => !open && setSelected(null)}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle className="text-sm flex items-center gap-2">
              <Users className="h-4 w-4 text-blue-500" />
              {selected?.hoTen}
              <span className="text-xs font-normal text-slate-400">({selected?.maNV})</span>
            </DialogTitle>
          </DialogHeader>

          {detail && (
            <div className="space-y-4 max-h-[70vh] overflow-y-auto pr-1">
              {/* Personal info */}
              <div>
                <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-wide mb-2">Thông tin cá nhân</p>
                <div className="space-y-1">
                  {[
                    { icon: Briefcase, label: 'Chức vụ', value: detail.chucVu },
                    { icon: Phone, label: 'Điện thoại', value: detail.soDienThoai },
                    { icon: Mail, label: 'Email', value: detail.email },
                    { icon: Calendar, label: 'Ngày vào làm', value: detail.ngayVaoLam ? format(new Date(detail.ngayVaoLam), 'dd/MM/yyyy') : null },
                  ].map(({ icon: Icon, label, value }) => value ? (
                    <div key={label} className="flex items-center gap-2 text-xs py-1 border-b last:border-0">
                      <Icon className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                      <span className="text-slate-500 w-24 shrink-0">{label}</span>
                      <span className="text-slate-800">{value}</span>
                    </div>
                  ) : null)}
                  {detail.taiKhoan && (
                    <div className="flex items-center gap-2 text-xs py-1">
                      <span className="text-slate-500 w-24 shrink-0 ml-5.5">Vai trò</span>
                      <span className={cn(
                        'text-[10px] px-1.5 py-px rounded-full font-medium',
                        VAI_TRO_COLORS[detail.taiKhoan.vaiTro] ?? '',
                      )}>
                        {detail.taiKhoan.vaiTro}
                      </span>
                    </div>
                  )}
                </div>
              </div>

              {/* Salary — inline editable */}
              <div>
                <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-wide mb-2">
                  Thông tin lương <span className="text-blue-400 normal-case">(click để sửa)</span>
                </p>
                <SalaryEditRow
                  label="Lương cơ bản" value={detail.luongCoBan}
                  field="luongCoBan" maNV={detail.maNV} onSaved={() => qc.invalidateQueries({ queryKey: ['hr-employees'] })}
                />
                <SalaryEditRow
                  label="Hoa hồng (%)" value={detail.phanTramHoaHong}
                  field="phanTramHoaHong" maNV={detail.maNV} onSaved={() => qc.invalidateQueries({ queryKey: ['hr-employees'] })}
                />
              </div>

              {/* Leave history */}
              {(detail as typeof detail & { ngayPheps?: LeaveItem[] }).ngayPheps?.length ? (
                <div>
                  <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-wide mb-2">Lịch sử nghỉ phép (10 gần nhất)</p>
                  <div className="space-y-1.5">
                    {(detail as typeof detail & { ngayPheps: LeaveItem[] }).ngayPheps.map((np) => (
                      <div key={np.maNP} className="flex items-center gap-2 text-xs p-2 bg-slate-50 rounded">
                        <Badge variant="outline" className={cn('text-[10px] shrink-0', LEAVE_COLORS[np.trangThaiDuyet])}>
                          {np.trangThaiDuyet === 'ChoDuyet' ? 'Chờ' : np.trangThaiDuyet === 'DaDuyet' ? 'Duyệt' : 'Từ chối'}
                        </Badge>
                        <span className="text-slate-600">{LOAI_PHEP[np.loaiPhep]}</span>
                        <span className="text-slate-400 ml-auto">
                          {format(new Date(np.tuNgay), 'dd/MM')} — {format(new Date(np.denNgay), 'dd/MM/yyyy')}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              ) : null}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
