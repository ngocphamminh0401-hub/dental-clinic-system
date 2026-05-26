'use client'

import { useState, useRef } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Loader2, Search, Plus, Check, X, Pencil } from 'lucide-react'
import { adminApi } from '@/lib/api'
import type { ServiceCatalogItem } from '@/types/admin'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Switch } from '@/components/ui/switch'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'
import { cn } from '@/lib/utils'

const fmt = (n: number) =>
  new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(n)

function InlinePriceEditor({
  item,
  onSave,
}: {
  item: ServiceCatalogItem
  onSave: (newPrice: number) => void
}) {
  const [editing, setEditing] = useState(false)
  const [val, setVal] = useState(String(item.giaDichVu))
  const inputRef = useRef<HTMLInputElement>(null)

  const startEdit = () => {
    setVal(String(item.giaDichVu))
    setEditing(true)
    setTimeout(() => inputRef.current?.select(), 0)
  }

  const commit = () => {
    const n = Number(val.replace(/[^0-9]/g, ''))
    if (!isNaN(n) && n >= 0) onSave(n)
    setEditing(false)
  }

  const cancel = () => { setEditing(false); setVal(String(item.giaDichVu)) }

  if (!editing) {
    return (
      <button
        onClick={startEdit}
        className="group flex items-center gap-1.5 text-right text-slate-800 font-semibold hover:text-blue-600 transition-colors"
        title="Nhấn để sửa giá"
      >
        {fmt(item.giaDichVu)}
        <Pencil className="h-3 w-3 opacity-0 group-hover:opacity-100 text-blue-400 shrink-0" />
      </button>
    )
  }

  return (
    <div className="flex items-center gap-1">
      <input
        ref={inputRef}
        type="number"
        min={0}
        step={1000}
        value={val}
        onChange={(e) => setVal(e.target.value)}
        onKeyDown={(e) => { if (e.key === 'Enter') commit(); if (e.key === 'Escape') cancel() }}
        className="w-28 h-6 text-xs text-right border border-blue-300 rounded px-1 focus:outline-none focus:ring-1 focus:ring-blue-400"
        autoFocus
      />
      <button onClick={commit} className="text-green-600 hover:text-green-700">
        <Check className="h-3.5 w-3.5" />
      </button>
      <button onClick={cancel} className="text-slate-400 hover:text-slate-600">
        <X className="h-3.5 w-3.5" />
      </button>
    </div>
  )
}

export function ServiceCatalogView() {
  const qc = useQueryClient()
  const [search, setSearch] = useState('')
  const [applied, setApplied] = useState('')
  const [page, setPage] = useState(1)
  const [showAdd, setShowAdd] = useState(false)
  const [newForm, setNewForm] = useState({ tenThuThuat: '', nhom: '', giaDichVu: '', thoiGianThucHien: '' })
  const LIMIT = 50

  const { data, isLoading } = useQuery({
    queryKey: ['admin-services', applied, page],
    queryFn: () => adminApi.listServices({ q: applied || undefined, page }),
  })

  const updateMutation = useMutation({
    mutationFn: ({ id, patch }: { id: string; patch: Partial<ServiceCatalogItem> }) =>
      adminApi.updateService(id, patch),
    onSuccess: (updated) => {
      qc.setQueryData<{ items: ServiceCatalogItem[]; total: number }>(
        ['admin-services', applied, page],
        (old) =>
          old
            ? { ...old, items: old.items.map((i) => (i.maThuThuat === updated.maThuThuat ? updated : i)) }
            : old,
      )
    },
  })

  const createMutation = useMutation({
    mutationFn: () =>
      adminApi.createService({
        tenThuThuat: newForm.tenThuThuat,
        nhom: newForm.nhom || undefined,
        giaDichVu: Number(newForm.giaDichVu),
        thoiGianThucHien: newForm.thoiGianThucHien ? Number(newForm.thoiGianThucHien) : undefined,
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin-services'] })
      setShowAdd(false)
      setNewForm({ tenThuThuat: '', nhom: '', giaDichVu: '', thoiGianThucHien: '' })
    },
  })

  const totalPages = data ? Math.ceil(data.total / LIMIT) : 1

  // Group items by nhom
  const groups = data?.items.reduce<Record<string, ServiceCatalogItem[]>>((acc, item) => {
    const g = item.nhom ?? 'Khác'
    if (!acc[g]) acc[g] = []
    acc[g].push(item)
    return acc
  }, {}) ?? {}

  return (
    <div className="h-full flex flex-col">
      {/* Toolbar */}
      <div className="bg-white border-b px-3 py-2 flex items-center gap-2">
        <div className="flex items-center gap-1.5 flex-1 max-w-xs">
          <Input
            placeholder="Tìm dịch vụ..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter') { setApplied(search.trim()); setPage(1) } }}
            className="h-7 text-xs"
          />
          <Button size="sm" onClick={() => { setApplied(search.trim()); setPage(1) }} className="h-7 px-2">
            <Search className="h-3.5 w-3.5" />
          </Button>
        </div>
        <Button size="sm" onClick={() => setShowAdd(true)} className="h-7 text-xs ml-auto gap-1">
          <Plus className="h-3.5 w-3.5" />
          Thêm dịch vụ
        </Button>
        <span className="text-[10px] text-slate-400">{data?.total ?? 0} dịch vụ</span>
      </div>

      {/* Table */}
      <div className="flex-1 overflow-auto">
        {isLoading ? (
          <div className="flex items-center justify-center h-32 text-slate-400">
            <Loader2 className="h-5 w-5 animate-spin mr-2" />
            <span className="text-sm">Đang tải...</span>
          </div>
        ) : !data?.items.length ? (
          <div className="flex items-center justify-center h-32 text-slate-400 text-sm">Không có dịch vụ nào</div>
        ) : (
          <table className="w-full text-xs">
            <thead className="sticky top-0 bg-slate-100 border-b z-10">
              <tr>
                <th className="text-left px-4 py-2.5 font-semibold text-slate-600 w-20">Mã</th>
                <th className="text-left px-3 py-2.5 font-semibold text-slate-600">Tên dịch vụ</th>
                <th className="text-left px-3 py-2.5 font-semibold text-slate-600 w-28">Nhóm</th>
                <th className="text-right px-3 py-2.5 font-semibold text-slate-600 w-44">
                  Giá niêm yết <span className="text-[10px] font-normal text-blue-400">(click để sửa)</span>
                </th>
                <th className="text-center px-3 py-2.5 font-semibold text-slate-600 w-24">T.gian (phút)</th>
                <th className="text-center px-3 py-2.5 font-semibold text-slate-600 w-20">Áp dụng</th>
              </tr>
            </thead>
            <tbody>
              {Object.entries(groups).map(([nhom, items]) => (
                <>
                  <tr key={`group-${nhom}`} className="bg-slate-50">
                    <td colSpan={6} className="px-4 py-1.5">
                      <span className="text-[10px] font-semibold text-slate-500 uppercase tracking-wide">{nhom}</span>
                      <span className="ml-2 text-[10px] text-slate-400">{items.length} dịch vụ</span>
                    </td>
                  </tr>
                  {items.map((item) => (
                    <tr
                      key={item.maThuThuat}
                      className={cn(
                        'border-b hover:bg-slate-50 transition-colors',
                        !item.trangThai && 'opacity-50',
                      )}
                    >
                      <td className="px-4 py-2.5 font-mono text-slate-500">{item.maThuThuat}</td>
                      <td className="px-3 py-2.5 font-medium text-slate-800">{item.tenThuThuat}</td>
                      <td className="px-3 py-2.5">
                        {item.nhom && (
                          <Badge variant="outline" className="text-[10px] text-slate-500">{item.nhom}</Badge>
                        )}
                      </td>
                      <td className="px-3 py-2.5 text-right">
                        <InlinePriceEditor
                          item={item}
                          onSave={(giaDichVu) =>
                            updateMutation.mutate({ id: item.maThuThuat, patch: { giaDichVu } })
                          }
                        />
                      </td>
                      <td className="px-3 py-2.5 text-center text-slate-500">
                        {item.thoiGianThucHien ?? '—'}
                      </td>
                      <td className="px-3 py-2.5 text-center">
                        <Switch
                          checked={!!item.trangThai}
                          onCheckedChange={(checked) =>
                            updateMutation.mutate({ id: item.maThuThuat, patch: { trangThai: checked ? 1 : 0 } })
                          }
                          disabled={updateMutation.isPending}
                        />
                      </td>
                    </tr>
                  ))}
                </>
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

      {/* Add service dialog */}
      <Dialog open={showAdd} onOpenChange={setShowAdd}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-sm">Thêm dịch vụ mới</DialogTitle>
          </DialogHeader>
          <div className="space-y-3 py-2">
            <div>
              <Label className="text-xs">Tên dịch vụ *</Label>
              <Input
                value={newForm.tenThuThuat}
                onChange={(e) => setNewForm((f) => ({ ...f, tenThuThuat: e.target.value }))}
                className="h-8 text-xs mt-1"
                placeholder="VD: Nhổ răng sữa"
              />
            </div>
            <div>
              <Label className="text-xs">Nhóm dịch vụ</Label>
              <Input
                value={newForm.nhom}
                onChange={(e) => setNewForm((f) => ({ ...f, nhom: e.target.value }))}
                className="h-8 text-xs mt-1"
                placeholder="VD: Phẫu thuật"
              />
            </div>
            <div className="flex gap-2">
              <div className="flex-1">
                <Label className="text-xs">Giá dịch vụ (VND) *</Label>
                <Input
                  type="number"
                  min={0}
                  step={1000}
                  value={newForm.giaDichVu}
                  onChange={(e) => setNewForm((f) => ({ ...f, giaDichVu: e.target.value }))}
                  className="h-8 text-xs mt-1"
                  placeholder="0"
                />
              </div>
              <div className="flex-1">
                <Label className="text-xs">Thời gian (phút)</Label>
                <Input
                  type="number"
                  min={1}
                  value={newForm.thoiGianThucHien}
                  onChange={(e) => setNewForm((f) => ({ ...f, thoiGianThucHien: e.target.value }))}
                  className="h-8 text-xs mt-1"
                  placeholder="30"
                />
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" size="sm" onClick={() => setShowAdd(false)} className="text-xs">Hủy</Button>
            <Button
              size="sm"
              className="text-xs"
              disabled={!newForm.tenThuThuat || !newForm.giaDichVu || createMutation.isPending}
              onClick={() => createMutation.mutate()}
            >
              {createMutation.isPending && <Loader2 className="h-3 w-3 mr-1 animate-spin" />}
              Thêm dịch vụ
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
