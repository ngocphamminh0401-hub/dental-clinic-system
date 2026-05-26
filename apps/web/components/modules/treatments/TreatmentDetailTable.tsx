'use client'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import type { TreatmentDetailItem } from '@/types/treatment'

const STATUS_OPTIONS = [
  { value: 'ChuaThucHien', label: 'Chua thuc hien' },
  { value: 'DaThucHien', label: 'Da thuc hien' },
  { value: 'HuyBo', label: 'Huy bo' },
] as const

export function TreatmentDetailTable({
  items,
  onChange,
}: {
  items: TreatmentDetailItem[]
  onChange: (items: TreatmentDetailItem[]) => void
}) {
  const updateItem = (index: number, patch: Partial<TreatmentDetailItem>) => {
    const next = items.map((item, idx) => (idx === index ? { ...item, ...patch } : item))
    onChange(next)
  }

  const addItem = () => {
    onChange([
      ...items,
      {
        maThuThuat: '',
        viTriRang: '',
        soLuong: 1,
        donGia: 0,
        trangThai: 'ChuaThucHien',
      },
    ])
  }

  const removeItem = (index: number) => {
    onChange(items.filter((_, idx) => idx !== index))
  }

  return (
    <div className="rounded-lg border bg-white p-4">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-slate-700">Chi tiet dieu tri</h3>
        <Button size="sm" onClick={addItem}>Them muc</Button>
      </div>

      <div className="mt-3 space-y-3">
        {items.map((item, idx) => (
          <div key={idx} className="grid grid-cols-6 gap-2 text-xs">
            <Input
              className="col-span-2"
              placeholder="Ma thu thuat"
              value={item.maThuThuat}
              onChange={(e) => updateItem(idx, { maThuThuat: e.target.value })}
            />
            <Input
              placeholder="Vi tri rang"
              value={item.viTriRang ?? ''}
              onChange={(e) => updateItem(idx, { viTriRang: e.target.value })}
            />
            <Input
              type="number"
              min={1}
              placeholder="So luong"
              value={item.soLuong}
              onChange={(e) => updateItem(idx, { soLuong: Number(e.target.value) })}
            />
            <Input
              type="number"
              min={0}
              placeholder="Don gia"
              value={item.donGia}
              onChange={(e) => updateItem(idx, { donGia: Number(e.target.value) })}
            />
            <Select
              value={item.trangThai}
              onValueChange={(value) => updateItem(idx, { trangThai: value as TreatmentDetailItem['trangThai'] })}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {STATUS_OPTIONS.map((opt) => (
                  <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Button
              variant="outline"
              size="sm"
              className="col-span-6 justify-self-end"
              onClick={() => removeItem(idx)}
            >
              Xoa
            </Button>
          </div>
        ))}
      </div>
    </div>
  )
}
