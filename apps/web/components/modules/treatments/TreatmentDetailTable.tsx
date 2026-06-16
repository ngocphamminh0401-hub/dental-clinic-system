'use client'

import { Plus, Trash2, Wrench } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { cn } from '@/lib/utils'
import type { TreatmentDetailItem } from '@/types/treatment'

// ─── Constants ────────────────────────────────────────────────────────────────

const STATUS_OPTIONS: { value: NonNullable<TreatmentDetailItem['trangThai']>; label: string; cls: string }[] = [
  { value: 'ChuaThucHien', label: 'Chưa thực hiện', cls: 'text-amber-600 bg-amber-50 border-amber-200' },
  { value: 'DaThucHien',   label: 'Đã thực hiện',   cls: 'text-green-600 bg-green-50 border-green-200' },
  { value: 'HuyBo',        label: 'Hủy bỏ',         cls: 'text-slate-500 bg-slate-50 border-slate-200' },
]

function fmt(n: number) {
  return n.toLocaleString('vi-VN') + ' ₫'
}

// ─── ColHeader ────────────────────────────────────────────────────────────────

function ColHeader({ children, className }: { children?: React.ReactNode; className?: string }) {
  return (
    <th className={cn(
      'px-2 py-2 text-[10px] font-bold text-slate-500 uppercase tracking-wide text-left whitespace-nowrap',
      className,
    )}>
      {children}
    </th>
  )
}

// ─── TreatmentDetailTable ─────────────────────────────────────────────────────

export function TreatmentDetailTable({
  items,
  onChange,
}: {
  items: TreatmentDetailItem[]
  onChange: (items: TreatmentDetailItem[]) => void
}) {
  const update = (idx: number, patch: Partial<TreatmentDetailItem>) => {
    onChange(items.map((item, i) => {
      if (i !== idx) return item
      const updated = { ...item, ...patch }
      updated.thanhTien = updated.soLuong * updated.donGia
      return updated
    }))
  }

  const add = () => {
    onChange([
      ...items,
      { maThuThuat: '', viTriRang: '', soLuong: 1, donGia: 0, thanhTien: 0, trangThai: 'ChuaThucHien', ghiChu: '' },
    ])
  }

  const remove = (idx: number) => onChange(items.filter((_, i) => i !== idx))

  const totalAmount = items.reduce((sum, it) => sum + (it.soLuong * it.donGia), 0)

  return (
    <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">

      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-slate-100 bg-slate-50">
        <div className="flex items-center gap-2">
          <Wrench className="w-3.5 h-3.5 text-indigo-500" />
          <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wide">Chi tiết điều trị</h3>
          {items.length > 0 && (
            <span className="ml-1 px-1.5 py-0.5 rounded-full bg-indigo-100 text-indigo-600 text-[10px] font-bold">
              {items.length}
            </span>
          )}
        </div>
        <Button size="sm" onClick={add} className="h-7 text-[11px] gap-1 px-2.5">
          <Plus className="w-3 h-3" />
          Thêm thủ thuật
        </Button>
      </div>

      {items.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-10 gap-2 text-slate-300">
          <Wrench className="w-8 h-8" />
          <p className="text-xs text-slate-400">Chưa có thủ thuật nào. Nhấn &ldquo;Thêm thủ thuật&rdquo; để bắt đầu.</p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/60">
                <ColHeader className="w-8 text-center">STT</ColHeader>
                <ColHeader className="min-w-[160px]">Thủ thuật</ColHeader>
                <ColHeader className="w-24">Vị trí răng</ColHeader>
                <ColHeader className="w-20 text-right">Số lượng</ColHeader>
                <ColHeader className="w-28 text-right">Đơn giá (₫)</ColHeader>
                <ColHeader className="w-28 text-right">Thành tiền</ColHeader>
                <ColHeader className="w-36">Trạng thái</ColHeader>
                <ColHeader className="min-w-[120px]">Ghi chú</ColHeader>
                <ColHeader className="w-10" />
              </tr>
            </thead>
            <tbody>
              {items.map((item, idx) => (
                <tr
                  key={idx}
                  className={cn(
                    'border-b border-slate-50 hover:bg-slate-50/50 transition-colors',
                    item.trangThai === 'HuyBo' && 'opacity-50',
                  )}
                >
                  {/* STT */}
                  <td className="px-2 py-2 text-center text-slate-400 font-mono">{idx + 1}</td>

                  {/* Thủ thuật */}
                  <td className="px-2 py-1.5">
                    <Input
                      value={item.maThuThuat}
                      onChange={(e) => update(idx, { maThuThuat: e.target.value })}
                      placeholder="Tên / mã thủ thuật..."
                      className="h-7 text-xs border-slate-200"
                    />
                  </td>

                  {/* Vị trí răng */}
                  <td className="px-2 py-1.5">
                    <Input
                      value={item.viTriRang ?? ''}
                      onChange={(e) => update(idx, { viTriRang: e.target.value })}
                      placeholder="11, 12..."
                      className="h-7 text-xs border-slate-200 text-center"
                    />
                  </td>

                  {/* Số lượng */}
                  <td className="px-2 py-1.5">
                    <Input
                      type="number"
                      min={1}
                      value={item.soLuong}
                      onChange={(e) => update(idx, { soLuong: Math.max(1, Number(e.target.value)) })}
                      className="h-7 text-xs border-slate-200 text-right"
                    />
                  </td>

                  {/* Đơn giá */}
                  <td className="px-2 py-1.5">
                    <Input
                      type="number"
                      min={0}
                      step={1000}
                      value={item.donGia}
                      onChange={(e) => update(idx, { donGia: Number(e.target.value) })}
                      className="h-7 text-xs border-slate-200 text-right"
                    />
                  </td>

                  {/* Thành tiền */}
                  <td className="px-2 py-1.5 text-right font-semibold text-slate-700 whitespace-nowrap">
                    {fmt(item.soLuong * item.donGia)}
                  </td>

                  {/* Trạng thái */}
                  <td className="px-2 py-1.5">
                    <Select
                      value={item.trangThai ?? 'ChuaThucHien'}
                      onValueChange={(v) => update(idx, { trangThai: v as TreatmentDetailItem['trangThai'] })}
                    >
                      <SelectTrigger className="h-7 text-xs border-slate-200">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {STATUS_OPTIONS.map((opt) => (
                          <SelectItem key={opt.value} value={opt.value} className="text-xs">
                            {opt.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </td>

                  {/* Ghi chú */}
                  <td className="px-2 py-1.5">
                    <Input
                      value={item.ghiChu ?? ''}
                      onChange={(e) => update(idx, { ghiChu: e.target.value })}
                      placeholder="Ghi chú..."
                      className="h-7 text-xs border-slate-200"
                    />
                  </td>

                  {/* Xóa */}
                  <td className="px-2 py-1.5 text-center">
                    <button
                      type="button"
                      onClick={() => remove(idx)}
                      className="w-6 h-6 rounded flex items-center justify-center text-slate-300 hover:text-red-500 hover:bg-red-50 transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>

            {/* Total row */}
            <tfoot>
              <tr className="bg-slate-50 border-t-2 border-slate-200">
                <td colSpan={5} className="px-3 py-2 text-xs font-bold text-slate-600 text-right">
                  Tổng cộng:
                </td>
                <td className="px-2 py-2 text-right text-sm font-bold text-indigo-600 whitespace-nowrap">
                  {fmt(totalAmount)}
                </td>
                <td colSpan={3} />
              </tr>
            </tfoot>
          </table>
        </div>
      )}
    </div>
  )
}
