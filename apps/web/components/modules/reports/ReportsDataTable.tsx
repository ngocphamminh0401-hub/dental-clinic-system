'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'
import type { DailyRevenue } from '@/types/reports'

const fmt = (n: number) =>
  new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(n)

const PAGE_SIZE = 15

interface Props {
  data: DailyRevenue[]
}

export function ReportsDataTable({ data }: Props) {
  const [page, setPage] = useState(1)
  const totalPages = Math.max(1, Math.ceil(data.length / PAGE_SIZE))
  const slice = data.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)

  return (
    <div className="bg-white rounded-lg border shadow-sm">
      <div className="px-4 py-3 border-b flex items-center justify-between">
        <p className="text-xs font-semibold text-slate-700">
          Chi tiết doanh thu / chi phí theo ngày
        </p>
        <span className="text-[10px] text-slate-400">{data.length} ngày</span>
      </div>

      <div className="overflow-auto">
        <table className="w-full text-xs">
          <thead className="sticky top-0 bg-slate-50 border-b">
            <tr>
              <th className="text-left px-4 py-2.5 font-semibold text-slate-600 w-32">Ngày</th>
              <th className="text-right px-4 py-2.5 font-semibold text-slate-600">Doanh thu</th>
              <th className="text-right px-4 py-2.5 font-semibold text-slate-600">Chi phí</th>
              <th className="text-right px-4 py-2.5 font-semibold text-slate-600">Lợi nhuận</th>
              <th className="text-center px-4 py-2.5 font-semibold text-slate-600 w-24">Trạng thái</th>
            </tr>
          </thead>
          <tbody>
            {slice.length === 0 ? (
              <tr>
                <td colSpan={5} className="text-center py-10 text-slate-400">
                  Không có dữ liệu
                </td>
              </tr>
            ) : (
              slice.map((row) => (
                <tr key={row.date} className="border-b hover:bg-slate-50 transition-colors">
                  <td className="px-4 py-2.5 font-mono text-slate-600">{row.date}</td>
                  <td className="px-4 py-2.5 text-right font-semibold text-blue-600">
                    {row.revenue > 0 ? fmt(row.revenue) : <span className="text-slate-300">—</span>}
                  </td>
                  <td className="px-4 py-2.5 text-right text-rose-500">
                    {row.expense > 0 ? fmt(row.expense) : <span className="text-slate-300">—</span>}
                  </td>
                  <td className={cn(
                    'px-4 py-2.5 text-right font-bold',
                    row.profit > 0 ? 'text-emerald-600' : row.profit < 0 ? 'text-red-600' : 'text-slate-400',
                  )}>
                    {fmt(row.profit)}
                  </td>
                  <td className="px-4 py-2.5 text-center">
                    <Badge
                      variant="outline"
                      className={cn(
                        'text-[10px]',
                        row.profit > 0
                          ? 'text-emerald-600 border-emerald-200 bg-emerald-50'
                          : row.profit < 0
                          ? 'text-red-600 border-red-200 bg-red-50'
                          : 'text-slate-500 border-slate-200',
                      )}
                    >
                      {row.profit > 0 ? 'Lãi' : row.profit < 0 ? 'Lỗ' : 'Hòa vốn'}
                    </Badge>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {totalPages > 1 && (
        <div className="border-t px-4 py-2 flex items-center justify-between bg-slate-50">
          <span className="text-xs text-slate-500">
            Trang {page}/{totalPages} · {data.length} bản ghi
          </span>
          <div className="flex gap-1">
            <Button
              size="sm" variant="outline"
              className="h-6 px-2 text-xs"
              disabled={page <= 1}
              onClick={() => setPage((p) => p - 1)}
            >
              ← Trước
            </Button>
            <Button
              size="sm" variant="outline"
              className="h-6 px-2 text-xs"
              disabled={page >= totalPages}
              onClick={() => setPage((p) => p + 1)}
            >
              Tiếp →
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}
