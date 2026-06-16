'use client'

import { Plus, Trash2, Pill } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import type { PrescriptionItem } from '@/types/treatment'

// ─── Helpers ──────────────────────────────────────────────────────────────────

function fmt(n: number) {
  return n.toLocaleString('vi-VN') + ' ₫'
}

function ColHeader({ children, className }: { children?: React.ReactNode; className?: string }) {
  return (
    <th className={`px-2 py-2 text-[10px] font-bold text-slate-500 uppercase tracking-wide text-left whitespace-nowrap ${className ?? ''}`}>
      {children}
    </th>
  )
}

// ─── PrescriptionTable ────────────────────────────────────────────────────────

export function PrescriptionTable({
  items,
  onChange,
}: {
  items: PrescriptionItem[]
  onChange: (items: PrescriptionItem[]) => void
}) {
  const update = (idx: number, patch: Partial<PrescriptionItem>) => {
    onChange(items.map((item, i) => (i === idx ? { ...item, ...patch } : item)))
  }

  const add = () => {
    onChange([
      ...items,
      { maThuoc: '', soLuong: 1, donViTinh: '', cachDung: '', soNgayDung: 1, donGia: 0 },
    ])
  }

  const remove = (idx: number) => onChange(items.filter((_, i) => i !== idx))

  const totalAmount = items.reduce((sum, it) => sum + it.soLuong * it.donGia, 0)

  return (
    <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">

      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-slate-100 bg-slate-50">
        <div className="flex items-center gap-2">
          <Pill className="w-3.5 h-3.5 text-emerald-500" />
          <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wide">Đơn thuốc</h3>
          {items.length > 0 && (
            <span className="ml-1 px-1.5 py-0.5 rounded-full bg-emerald-100 text-emerald-600 text-[10px] font-bold">
              {items.length}
            </span>
          )}
        </div>
        <Button size="sm" onClick={add} className="h-7 text-[11px] gap-1 px-2.5 bg-emerald-600 hover:bg-emerald-700">
          <Plus className="w-3 h-3" />
          Thêm thuốc
        </Button>
      </div>

      {items.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-10 gap-2">
          <Pill className="w-8 h-8 text-slate-200" />
          <p className="text-xs text-slate-400">Chưa có thuốc nào. Nhấn &ldquo;Thêm thuốc&rdquo; để kê đơn.</p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/60">
                <ColHeader className="w-8 text-center">STT</ColHeader>
                <ColHeader className="min-w-[140px]">Tên thuốc</ColHeader>
                <ColHeader className="w-20 text-right">Số lượng</ColHeader>
                <ColHeader className="w-20">Đơn vị</ColHeader>
                <ColHeader className="min-w-[120px]">Cách dùng</ColHeader>
                <ColHeader className="w-20 text-right">Số ngày</ColHeader>
                <ColHeader className="w-28 text-right">Đơn giá (₫)</ColHeader>
                <ColHeader className="w-10" />
              </tr>
            </thead>
            <tbody>
              {items.map((item, idx) => (
                <tr key={idx} className="border-b border-slate-50 hover:bg-slate-50/50 transition-colors">

                  {/* STT */}
                  <td className="px-2 py-2 text-center text-slate-400 font-mono">{idx + 1}</td>

                  {/* Tên thuốc */}
                  <td className="px-2 py-1.5">
                    <Input
                      value={item.maThuoc}
                      onChange={(e) => update(idx, { maThuoc: e.target.value })}
                      placeholder="Tên / mã thuốc..."
                      className="h-7 text-xs border-slate-200"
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

                  {/* Đơn vị */}
                  <td className="px-2 py-1.5">
                    <Input
                      value={item.donViTinh}
                      onChange={(e) => update(idx, { donViTinh: e.target.value })}
                      placeholder="viên, ml..."
                      className="h-7 text-xs border-slate-200"
                    />
                  </td>

                  {/* Cách dùng */}
                  <td className="px-2 py-1.5">
                    <Input
                      value={item.cachDung ?? ''}
                      onChange={(e) => update(idx, { cachDung: e.target.value })}
                      placeholder="2 lần/ngày sau ăn..."
                      className="h-7 text-xs border-slate-200"
                    />
                  </td>

                  {/* Số ngày dùng */}
                  <td className="px-2 py-1.5">
                    <Input
                      type="number"
                      min={1}
                      value={item.soNgayDung ?? 1}
                      onChange={(e) => update(idx, { soNgayDung: Math.max(1, Number(e.target.value)) })}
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
                <td colSpan={6} className="px-3 py-2 text-xs font-bold text-slate-600 text-right">
                  Tổng tiền thuốc:
                </td>
                <td className="px-2 py-2 text-right text-sm font-bold text-emerald-600 whitespace-nowrap">
                  {fmt(totalAmount)}
                </td>
                <td />
              </tr>
            </tfoot>
          </table>
        </div>
      )}
    </div>
  )
}
