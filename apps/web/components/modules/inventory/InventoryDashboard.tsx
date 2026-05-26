'use client'

import { useQuery } from '@tanstack/react-query'
import {
  Loader2,
  PackageSearch,
  AlertTriangle,
  CalendarClock,
  Warehouse,
  TrendingDown,
} from 'lucide-react'
import { format } from 'date-fns'
import { inventoryApi } from '@/lib/api'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'

const fmt = (n: number) =>
  new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(n)

interface Props {
  onNavigate?: (tab: string) => void
}

export function InventoryDashboard({ onNavigate }: Props) {
  const { data: stats, isLoading: statsLoading } = useQuery({
    queryKey: ['inventory-stats'],
    queryFn: () => inventoryApi.getStats(),
    refetchInterval: 60_000,
  })

  const { data: lowStock, isLoading: lowLoading } = useQuery({
    queryKey: ['inventory-low-stock'],
    queryFn: () => inventoryApi.getLowStock(),
  })

  const { data: expiring, isLoading: expLoading } = useQuery({
    queryKey: ['inventory-expiring'],
    queryFn: () => inventoryApi.getExpiring(30),
  })

  const kpiCards = [
    {
      label: 'Tổng giá trị kho',
      value: stats ? fmt(stats.tongGiaTri) : '—',
      icon: Warehouse,
      color: 'text-blue-700',
      bg: 'bg-blue-50 border-blue-200',
    },
    {
      label: 'Mặt hàng sắp hết',
      value: stats ? String(stats.soMatHangSapHet) : '—',
      icon: TrendingDown,
      color: stats && stats.soMatHangSapHet > 0 ? 'text-red-700' : 'text-slate-600',
      bg:
        stats && stats.soMatHangSapHet > 0
          ? 'bg-red-50 border-red-200'
          : 'bg-slate-50 border-slate-200',
    },
    {
      label: 'Hàng cận/hết hạn (30 ngày)',
      value: stats ? String(stats.soHangCanDate) : '—',
      icon: CalendarClock,
      color: stats && stats.soHangCanDate > 0 ? 'text-amber-700' : 'text-slate-600',
      bg:
        stats && stats.soHangCanDate > 0
          ? 'bg-amber-50 border-amber-200'
          : 'bg-slate-50 border-slate-200',
    },
  ]

  return (
    <div className="h-full overflow-y-auto p-4 space-y-4">
      {/* KPI Cards */}
      <div className="grid grid-cols-3 gap-3">
        {kpiCards.map((card) => (
          <div
            key={card.label}
            className={`rounded-lg border p-4 ${card.bg} flex items-start gap-3`}
          >
            <div
              className={`h-9 w-9 rounded-lg flex items-center justify-center shrink-0 ${card.bg}`}
            >
              <card.icon className={`h-5 w-5 ${card.color}`} />
            </div>
            <div className="min-w-0">
              <p className="text-[10px] text-slate-500 uppercase tracking-wide font-medium">
                {card.label}
              </p>
              {statsLoading ? (
                <Loader2 className="h-4 w-4 animate-spin mt-1 text-slate-400" />
              ) : (
                <p className={`text-xl font-bold mt-0.5 ${card.color} truncate`}>
                  {card.value}
                </p>
              )}
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-4">
        {/* Low Stock Table */}
        <div className="bg-white rounded-lg border">
          <div className="flex items-center justify-between px-4 py-3 border-b">
            <div className="flex items-center gap-2">
              <TrendingDown className="h-4 w-4 text-red-500" />
              <span className="text-sm font-semibold text-slate-700">Cảnh báo sắp hết hàng</span>
              {lowStock && lowStock.length > 0 && (
                <Badge variant="outline" className="text-red-600 border-red-200 bg-red-50 text-[10px]">
                  {lowStock.length}
                </Badge>
              )}
            </div>
            <Button
              size="sm"
              variant="ghost"
              className="h-6 text-[11px] text-slate-500"
              onClick={() => onNavigate?.('catalog')}
            >
              Xem tất cả
            </Button>
          </div>

          <div className="overflow-auto max-h-64">
            {lowLoading ? (
              <div className="flex items-center justify-center py-8 text-slate-400">
                <Loader2 className="h-4 w-4 animate-spin mr-2" />
                <span className="text-xs">Đang tải...</span>
              </div>
            ) : !lowStock?.length ? (
              <div className="flex flex-col items-center justify-center py-8 text-slate-400 gap-1">
                <PackageSearch className="h-8 w-8 opacity-20" />
                <p className="text-xs">Không có cảnh báo</p>
              </div>
            ) : (
              <table className="w-full text-xs">
                <thead className="bg-slate-50 border-b">
                  <tr>
                    <th className="text-left px-3 py-2 font-semibold text-slate-500">Tên hàng</th>
                    <th className="text-center px-3 py-2 font-semibold text-slate-500">Loại</th>
                    <th className="text-right px-3 py-2 font-semibold text-slate-500">Tồn kho</th>
                    <th className="text-right px-3 py-2 font-semibold text-slate-500">Tối thiểu</th>
                  </tr>
                </thead>
                <tbody>
                  {lowStock.map((item) => (
                    <tr key={`${item.loai}-${item.id}`} className="border-b hover:bg-slate-50">
                      <td className="px-3 py-2">
                        <p className="font-medium text-slate-800 truncate max-w-[140px]">
                          {item.ten}
                        </p>
                        <p className="text-slate-400 font-mono text-[10px]">{item.id}</p>
                      </td>
                      <td className="px-3 py-2 text-center">
                        <Badge
                          variant="outline"
                          className={
                            item.loai === 'vatTieu'
                              ? 'bg-orange-50 text-orange-700 border-orange-200 text-[10px]'
                              : 'bg-blue-50 text-blue-700 border-blue-200 text-[10px]'
                          }
                        >
                          {item.loai === 'vatTieu' ? 'Vật tư' : 'Thuốc'}
                        </Badge>
                      </td>
                      <td className="px-3 py-2 text-right">
                        <span
                          className={`font-bold ${
                            item.tonKho === 0
                              ? 'text-red-600'
                              : item.tonKho <= item.tonToiThieu * 0.5
                                ? 'text-red-500'
                                : 'text-amber-600'
                          }`}
                        >
                          {item.tonKho} {item.donViTinh}
                        </span>
                      </td>
                      <td className="px-3 py-2 text-right text-slate-500">
                        {item.tonToiThieu} {item.donViTinh}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>

        {/* Expiring Table */}
        <div className="bg-white rounded-lg border">
          <div className="flex items-center justify-between px-4 py-3 border-b">
            <div className="flex items-center gap-2">
              <CalendarClock className="h-4 w-4 text-amber-500" />
              <span className="text-sm font-semibold text-slate-700">Cảnh báo hạn sử dụng</span>
              {expiring && expiring.length > 0 && (
                <Badge variant="outline" className="text-amber-600 border-amber-200 bg-amber-50 text-[10px]">
                  {expiring.length}
                </Badge>
              )}
            </div>
            <Button
              size="sm"
              variant="ghost"
              className="h-6 text-[11px] text-slate-500"
              onClick={() => onNavigate?.('catalog')}
            >
              Xem tất cả
            </Button>
          </div>

          <div className="overflow-auto max-h-64">
            {expLoading ? (
              <div className="flex items-center justify-center py-8 text-slate-400">
                <Loader2 className="h-4 w-4 animate-spin mr-2" />
                <span className="text-xs">Đang tải...</span>
              </div>
            ) : !expiring?.length ? (
              <div className="flex flex-col items-center justify-center py-8 text-slate-400 gap-1">
                <CalendarClock className="h-8 w-8 opacity-20" />
                <p className="text-xs">Không có cảnh báo</p>
              </div>
            ) : (
              <table className="w-full text-xs">
                <thead className="bg-slate-50 border-b">
                  <tr>
                    <th className="text-left px-3 py-2 font-semibold text-slate-500">Tên hàng</th>
                    <th className="text-right px-3 py-2 font-semibold text-slate-500">SL lô</th>
                    <th className="text-center px-3 py-2 font-semibold text-slate-500">Hạn SD</th>
                    <th className="text-center px-3 py-2 font-semibold text-slate-500">TT</th>
                  </tr>
                </thead>
                <tbody>
                  {expiring.map((item, i) => (
                    <tr key={i} className="border-b hover:bg-slate-50">
                      <td className="px-3 py-2">
                        <p className="font-medium text-slate-800 truncate max-w-[130px]">
                          {item.tenVT}
                        </p>
                        <p className="text-slate-400 font-mono text-[10px]">{item.maVT}</p>
                      </td>
                      <td className="px-3 py-2 text-right font-medium text-slate-700">
                        {item.soLuong}
                      </td>
                      <td className="px-3 py-2 text-center">
                        <span
                          className={
                            item.trangThai === 'expired' ? 'text-red-600 font-medium' : 'text-amber-600'
                          }
                        >
                          {format(new Date(item.hanSuDung), 'dd/MM/yyyy')}
                        </span>
                      </td>
                      <td className="px-3 py-2 text-center">
                        <Badge
                          variant="outline"
                          className={
                            item.trangThai === 'expired'
                              ? 'bg-red-50 text-red-700 border-red-200 text-[10px]'
                              : 'bg-amber-50 text-amber-700 border-amber-200 text-[10px]'
                          }
                        >
                          {item.trangThai === 'expired' ? (
                            <><AlertTriangle className="h-2.5 w-2.5 mr-0.5 inline" />Hết hạn</>
                          ) : (
                            'Cận date'
                          )}
                        </Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </div>

      {/* Quick actions */}
      <div className="bg-white rounded-lg border p-4">
        <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-3">
          Thao tác nhanh
        </p>
        <div className="flex gap-2">
          <Button
            size="sm"
            className="text-xs bg-orange-600 hover:bg-orange-700"
            onClick={() => onNavigate?.('receipt')}
          >
            Lập phiếu nhập kho
          </Button>
          <Button
            size="sm"
            variant="outline"
            className="text-xs"
            onClick={() => onNavigate?.('issue')}
          >
            Lập phiếu xuất kho
          </Button>
          <Button
            size="sm"
            variant="outline"
            className="text-xs"
            onClick={() => onNavigate?.('catalog')}
          >
            Xem danh mục vật tư
          </Button>
        </div>
      </div>
    </div>
  )
}
