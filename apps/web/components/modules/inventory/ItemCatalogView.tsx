'use client'

import { useState, useCallback } from 'react'
import { useQuery } from '@tanstack/react-query'
import {
  Loader2,
  Search,
  ArrowUp,
  ArrowDown,
  ArrowUpDown,
  AlertTriangle,
  Package,
} from 'lucide-react'
import { format } from 'date-fns'
import { inventoryApi } from '@/lib/api'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { cn } from '@/lib/utils'

const fmt = (n: number) =>
  new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(n)

type SortField = 'tenVT' | 'tonKho' | 'giaNhap' | 'hanSuDung'

interface SortState {
  field: SortField
  dir: 'asc' | 'desc'
}

export function ItemCatalogView() {
  const [search, setSearch] = useState('')
  const [appliedSearch, setAppliedSearch] = useState('')
  const [sort, setSort] = useState<SortState>({ field: 'tenVT', dir: 'asc' })
  const [filterLow, setFilterLow] = useState(false)
  const [page, setPage] = useState(1)
  const LIMIT = 30

  const { data, isLoading, refetch } = useQuery({
    queryKey: ['inventory-supplies', appliedSearch, sort, filterLow, page],
    queryFn: () =>
      inventoryApi.listSupplies({
        q: appliedSearch || undefined,
        lowStock: filterLow || undefined,
        sortBy: sort.field,
        sortDir: sort.dir,
        page,
        limit: LIMIT,
      }),
  })

  const handleSearch = useCallback(() => {
    setAppliedSearch(search.trim())
    setPage(1)
  }, [search])

  const toggleSort = (field: SortField) => {
    setSort((prev) =>
      prev.field === field
        ? { field, dir: prev.dir === 'asc' ? 'desc' : 'asc' }
        : { field, dir: 'asc' },
    )
    setPage(1)
  }

  const SortIcon = ({ field }: { field: SortField }) => {
    if (sort.field !== field) return <ArrowUpDown className="h-3 w-3 text-slate-400" />
    return sort.dir === 'asc' ? (
      <ArrowUp className="h-3 w-3 text-orange-500" />
    ) : (
      <ArrowDown className="h-3 w-3 text-orange-500" />
    )
  }

  const totalPages = data ? Math.ceil(data.total / LIMIT) : 1

  return (
    <div className="h-full flex flex-col">
      {/* Toolbar */}
      <div className="bg-white border-b px-3 py-2 flex items-center gap-2 flex-wrap">
        <div className="flex items-center gap-1.5 flex-1 max-w-xs">
          <Input
            placeholder="Tìm tên vật tư..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
            className="h-7 text-xs"
          />
          <Button size="sm" onClick={handleSearch} className="h-7 px-2">
            <Search className="h-3.5 w-3.5" />
          </Button>
        </div>

        <Select
          value={filterLow ? 'low' : 'all'}
          onValueChange={(v) => { setFilterLow(v === 'low'); setPage(1) }}
        >
          <SelectTrigger className="h-7 text-xs w-40">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all" className="text-xs">Tất cả</SelectItem>
            <SelectItem value="low" className="text-xs">Chỉ sắp hết</SelectItem>
          </SelectContent>
        </Select>

        <Button size="sm" variant="outline" onClick={() => refetch()} className="h-7 px-2">
          <Search className="h-3 w-3" />
        </Button>

        <div className="ml-auto flex items-center gap-1.5">
          {filterLow && (
            <Badge variant="outline" className="text-amber-600 border-amber-200 bg-amber-50 text-[10px]">
              <AlertTriangle className="h-2.5 w-2.5 mr-0.5" />
              Lọc sắp hết
            </Badge>
          )}
          <span className="text-[10px] text-slate-400">{data?.total ?? 0} mặt hàng</span>
        </div>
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
            <Package className="h-10 w-10 opacity-20" />
            <p className="text-sm">Không có mặt hàng nào</p>
          </div>
        ) : (
          <table className="w-full text-xs">
            <thead className="sticky top-0 bg-slate-100 border-b z-10">
              <tr>
                <th className="text-left px-4 py-2.5 font-semibold text-slate-600 w-16">Mã VT</th>
                <th className="text-left px-3 py-2.5 font-semibold text-slate-600">
                  <button
                    onClick={() => toggleSort('tenVT')}
                    className="flex items-center gap-1 hover:text-orange-600 transition-colors"
                  >
                    Tên vật tư <SortIcon field="tenVT" />
                  </button>
                </th>
                <th className="text-left px-3 py-2.5 font-semibold text-slate-600">Nhóm</th>
                <th className="text-left px-3 py-2.5 font-semibold text-slate-600">ĐVT</th>
                <th className="text-right px-3 py-2.5 font-semibold text-slate-600">
                  <button
                    onClick={() => toggleSort('tonKho')}
                    className="flex items-center gap-1 ml-auto hover:text-orange-600 transition-colors"
                  >
                    <SortIcon field="tonKho" /> Tồn kho
                  </button>
                </th>
                <th className="text-right px-3 py-2.5 font-semibold text-slate-600">Tối thiểu</th>
                <th className="text-right px-3 py-2.5 font-semibold text-slate-600">
                  <button
                    onClick={() => toggleSort('giaNhap')}
                    className="flex items-center gap-1 ml-auto hover:text-orange-600 transition-colors"
                  >
                    <SortIcon field="giaNhap" /> Giá nhập
                  </button>
                </th>
                <th className="text-center px-3 py-2.5 font-semibold text-slate-600">
                  <button
                    onClick={() => toggleSort('hanSuDung')}
                    className="flex items-center gap-1 hover:text-orange-600 transition-colors"
                  >
                    <SortIcon field="hanSuDung" /> Hạn SD
                  </button>
                </th>
                <th className="text-left px-3 py-2.5 font-semibold text-slate-600">Vị trí lưu</th>
              </tr>
            </thead>
            <tbody>
              {data.items.map((item) => {
                const isCritical = item.tonKho === 0
                const isLow = item.isLowStock

                return (
                  <tr
                    key={item.maVT}
                    className={cn(
                      'border-b transition-colors hover:brightness-95',
                      isCritical
                        ? 'bg-red-50'
                        : isLow
                          ? 'bg-amber-50'
                          : 'hover:bg-slate-50',
                    )}
                  >
                    <td className="px-4 py-2.5 font-mono text-slate-500">{item.maVT}</td>
                    <td className="px-3 py-2.5">
                      <div className="flex items-center gap-1.5">
                        {isLow && (
                          <AlertTriangle
                            className={cn(
                              'h-3.5 w-3.5 shrink-0',
                              isCritical ? 'text-red-500' : 'text-amber-500',
                            )}
                          />
                        )}
                        <span className="font-medium text-slate-800">{item.tenVT}</span>
                      </div>
                    </td>
                    <td className="px-3 py-2.5 text-slate-500">
                      {item.danhMucVatTieu?.tenNhom ?? '—'}
                    </td>
                    <td className="px-3 py-2.5 text-slate-500">{item.donViTinh}</td>
                    <td className="px-3 py-2.5 text-right">
                      <span
                        className={cn(
                          'font-bold',
                          isCritical
                            ? 'text-red-600'
                            : isLow
                              ? 'text-amber-600'
                              : 'text-slate-800',
                        )}
                      >
                        {item.tonKho}
                      </span>
                    </td>
                    <td className="px-3 py-2.5 text-right text-slate-500">{item.tonToiThieu}</td>
                    <td className="px-3 py-2.5 text-right text-slate-700">
                      {fmt(item.giaNhap)}
                    </td>
                    <td className="px-3 py-2.5 text-center">
                      {item.hanSuDung ? (
                        <span
                          className={
                            new Date(item.hanSuDung) < new Date()
                              ? 'text-red-600 font-medium'
                              : 'text-slate-500'
                          }
                        >
                          {format(new Date(item.hanSuDung), 'dd/MM/yyyy')}
                        </span>
                      ) : (
                        <span className="text-slate-300">—</span>
                      )}
                    </td>
                    <td className="px-3 py-2.5 text-slate-500">{item.viTriLuu ?? '—'}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        )}
      </div>

      {/* Pagination footer */}
      {data && data.total > LIMIT && (
        <div className="border-t bg-white px-4 py-2 flex items-center justify-between">
          <span className="text-xs text-slate-500">
            Trang {page}/{totalPages} · {data.total} mặt hàng
          </span>
          <div className="flex gap-1">
            <Button
              size="sm"
              variant="outline"
              className="h-6 px-2 text-xs"
              disabled={page <= 1}
              onClick={() => setPage((p) => p - 1)}
            >
              ← Trước
            </Button>
            <Button
              size="sm"
              variant="outline"
              className="h-6 px-2 text-xs"
              disabled={page >= totalPages}
              onClick={() => setPage((p) => p + 1)}
            >
              Tiếp →
            </Button>
          </div>
        </div>
      )}

      {/* Legend */}
      <div className="border-t bg-slate-50 px-4 py-1.5 flex items-center gap-4 text-[10px] text-slate-400">
        <span className="flex items-center gap-1">
          <span className="h-2.5 w-2.5 rounded bg-amber-100 border border-amber-300" />
          Sắp hết (tồn ≤ tối thiểu)
        </span>
        <span className="flex items-center gap-1">
          <span className="h-2.5 w-2.5 rounded bg-red-100 border border-red-300" />
          Hết hàng (tồn = 0)
        </span>
      </div>
    </div>
  )
}
