'use client'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import type { PrescriptionItem } from '@/types/treatment'

export function PrescriptionTable({
  items,
  onChange,
}: {
  items: PrescriptionItem[]
  onChange: (items: PrescriptionItem[]) => void
}) {
  const updateItem = (index: number, patch: Partial<PrescriptionItem>) => {
    const next = items.map((item, idx) => (idx === index ? { ...item, ...patch } : item))
    onChange(next)
  }

  const addItem = () => {
    onChange([
      ...items,
      {
        maThuoc: '',
        soLuong: 1,
        donViTinh: '',
        donGia: 0,
      },
    ])
  }

  const removeItem = (index: number) => {
    onChange(items.filter((_, idx) => idx !== index))
  }

  return (
    <div className="rounded-lg border bg-white p-4">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-slate-700">Don thuoc</h3>
        <Button size="sm" onClick={addItem}>Them thuoc</Button>
      </div>

      <div className="mt-3 space-y-3">
        {items.map((item, idx) => (
          <div key={idx} className="grid grid-cols-5 gap-2 text-xs">
            <Input
              className="col-span-2"
              placeholder="Ma thuoc"
              value={item.maThuoc}
              onChange={(e) => updateItem(idx, { maThuoc: e.target.value })}
            />
            <Input
              type="number"
              min={1}
              placeholder="So luong"
              value={item.soLuong}
              onChange={(e) => updateItem(idx, { soLuong: Number(e.target.value) })}
            />
            <Input
              placeholder="Don vi"
              value={item.donViTinh}
              onChange={(e) => updateItem(idx, { donViTinh: e.target.value })}
            />
            <Input
              type="number"
              min={0}
              placeholder="Don gia"
              value={item.donGia}
              onChange={(e) => updateItem(idx, { donGia: Number(e.target.value) })}
            />
            <Button
              variant="outline"
              size="sm"
              className="col-span-5 justify-self-end"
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
