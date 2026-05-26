'use client'

import { useState } from 'react'
import {
  LayoutDashboard,
  Package,
  PackageOpen,
  PackageCheck,
  History,
  RefreshCw,
} from 'lucide-react'
import { useQuery } from '@tanstack/react-query'
import { format } from 'date-fns'
import { inventoryApi } from '@/lib/api'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { InventoryDashboard } from './InventoryDashboard'
import { ItemCatalogView } from './ItemCatalogView'
import { ReceiptForm } from './ReceiptForm'
import { IssueForm } from './IssueForm'

const fmt = (n: number) =>
  new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(n)

type Tab = 'dashboard' | 'catalog' | 'receipt' | 'issue' | 'history'

interface Props {
  tab?: { params?: Record<string, unknown> }
}

export function InventoryView({ tab: _tab }: Props) {
  const [activeTab, setActiveTab] = useState<Tab>('dashboard')

  const tabs: {
    id: Tab
    label: string
    icon: React.ElementType
    badgeKey?: string
  }[] = [
    { id: 'dashboard', label: 'Tổng quan', icon: LayoutDashboard },
    { id: 'catalog', label: 'Danh mục VT', icon: Package },
    { id: 'receipt', label: 'Nhập kho', icon: PackageOpen },
    { id: 'issue', label: 'Xuất kho', icon: PackageCheck },
    { id: 'history', label: 'Lịch sử', icon: History },
  ]

  return (
    <div className="h-full flex flex-col">
      {/* Internal tab bar */}
      <div className="bg-white border-b flex items-center gap-0 px-3 pt-2">
        {tabs.map((t) => (
          <button
            key={t.id}
            onClick={() => setActiveTab(t.id)}
            className={[
              'flex items-center gap-1.5 px-4 py-1.5 text-xs font-medium rounded-t border border-b-0 mr-0.5 transition-colors',
              activeTab === t.id
                ? 'bg-orange-50 border-orange-300 text-orange-700'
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
        {activeTab === 'dashboard' && (
          <InventoryDashboard onNavigate={(t) => setActiveTab(t as Tab)} />
        )}
        {activeTab === 'catalog' && <ItemCatalogView />}
        {activeTab === 'receipt' && <ReceiptForm />}
        {activeTab === 'issue' && <IssueForm />}
        {activeTab === 'history' && <HistoryView />}
      </div>
    </div>
  )
}

// ─── History (Receipts + Issues list) ────────────────────────────────────────

function HistoryView() {
  const [histTab, setHistTab] = useState<'receipts' | 'issues'>('receipts')

  const { data: receipts, isLoading: rLoading, refetch: rRefetch } = useQuery({
    queryKey: ['inventory-receipts'],
    queryFn: () => inventoryApi.listReceipts({ limit: 30 }),
    enabled: histTab === 'receipts',
  })

  const { data: issues, isLoading: iLoading, refetch: iRefetch } = useQuery({
    queryKey: ['inventory-issues'],
    queryFn: () => inventoryApi.listIssues({ limit: 30 }),
    enabled: histTab === 'issues',
  })

  return (
    <div className="h-full flex flex-col">
      <div className="bg-white border-b px-4 py-2 flex items-center gap-2">
        <div className="flex gap-1">
          {(['receipts', 'issues'] as const).map((t) => (
            <button
              key={t}
              onClick={() => setHistTab(t)}
              className={[
                'px-3 py-1 text-xs rounded transition-colors',
                histTab === t
                  ? 'bg-orange-100 text-orange-700 font-medium'
                  : 'text-slate-500 hover:bg-slate-100',
              ].join(' ')}
            >
              {t === 'receipts' ? 'Phiếu nhập' : 'Phiếu xuất'}
            </button>
          ))}
        </div>
        <Button
          size="sm"
          variant="ghost"
          className="h-6 px-2 ml-auto"
          onClick={() => (histTab === 'receipts' ? rRefetch() : iRefetch())}
        >
          <RefreshCw className="h-3 w-3" />
        </Button>
      </div>

      <div className="flex-1 overflow-auto">
        {histTab === 'receipts' && (
          rLoading ? (
            <div className="flex items-center justify-center h-32 text-slate-400 text-sm">Đang tải...</div>
          ) : !receipts?.items.length ? (
            <div className="flex items-center justify-center h-32 text-slate-400 text-sm">Chưa có phiếu nhập</div>
          ) : (
            <table className="w-full text-xs">
              <thead className="sticky top-0 bg-slate-100 border-b z-10">
                <tr>
                  <th className="text-left px-4 py-2.5 font-semibold text-slate-600">Mã phiếu</th>
                  <th className="text-center px-3 py-2.5 font-semibold text-slate-600">Ngày nhập</th>
                  <th className="text-left px-3 py-2.5 font-semibold text-slate-600">Nhà CC</th>
                  <th className="text-right px-3 py-2.5 font-semibold text-slate-600">Tổng giá trị</th>
                  <th className="text-center px-3 py-2.5 font-semibold text-slate-600">Số dòng</th>
                  <th className="text-left px-3 py-2.5 font-semibold text-slate-600">NV lập</th>
                </tr>
              </thead>
              <tbody>
                {receipts.items.map((r) => (
                  <tr key={r.maNK} className="border-b hover:bg-slate-50">
                    <td className="px-4 py-2.5 font-mono text-slate-600">{r.maNK}</td>
                    <td className="px-3 py-2.5 text-center text-slate-500">
                      {format(new Date(r.ngayNhap), 'dd/MM/yyyy')}
                    </td>
                    <td className="px-3 py-2.5 text-slate-600">
                      {r.nhaCungCap?.tenNCC ?? <span className="text-slate-300">—</span>}
                    </td>
                    <td className="px-3 py-2.5 text-right font-semibold text-orange-600">
                      {fmt(r.tongGiaTri)}
                    </td>
                    <td className="px-3 py-2.5 text-center">
                      <Badge variant="outline" className="text-[10px]">
                        {r._count?.chiTietNhapKhos ?? 0} dòng
                      </Badge>
                    </td>
                    <td className="px-3 py-2.5 text-slate-500">
                      {r.nhanVien?.hoTen ?? r.maNV}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )
        )}

        {histTab === 'issues' && (
          iLoading ? (
            <div className="flex items-center justify-center h-32 text-slate-400 text-sm">Đang tải...</div>
          ) : !issues?.items.length ? (
            <div className="flex items-center justify-center h-32 text-slate-400 text-sm">Chưa có phiếu xuất</div>
          ) : (
            <table className="w-full text-xs">
              <thead className="sticky top-0 bg-slate-100 border-b z-10">
                <tr>
                  <th className="text-left px-4 py-2.5 font-semibold text-slate-600">Mã phiếu</th>
                  <th className="text-center px-3 py-2.5 font-semibold text-slate-600">Ngày xuất</th>
                  <th className="text-center px-3 py-2.5 font-semibold text-slate-600">Lý do</th>
                  <th className="text-left px-3 py-2.5 font-semibold text-slate-600">Phiếu khám</th>
                  <th className="text-center px-3 py-2.5 font-semibold text-slate-600">Số dòng</th>
                  <th className="text-left px-3 py-2.5 font-semibold text-slate-600">NV lập</th>
                </tr>
              </thead>
              <tbody>
                {issues.items.map((r) => (
                  <tr key={r.maXK} className="border-b hover:bg-slate-50">
                    <td className="px-4 py-2.5 font-mono text-slate-600">{r.maXK}</td>
                    <td className="px-3 py-2.5 text-center text-slate-500">
                      {format(new Date(r.ngayXuat), 'dd/MM/yyyy')}
                    </td>
                    <td className="px-3 py-2.5 text-center">
                      <Badge
                        variant="outline"
                        className={
                          r.lyDo === 'HuHong'
                            ? 'text-red-600 border-red-200 bg-red-50 text-[10px]'
                            : r.lyDo === 'DieuTri'
                              ? 'text-blue-600 border-blue-200 bg-blue-50 text-[10px]'
                              : 'text-slate-600 text-[10px]'
                        }
                      >
                        {r.lyDo}
                      </Badge>
                    </td>
                    <td className="px-3 py-2.5 font-mono text-slate-400">
                      {r.maPK ?? '—'}
                    </td>
                    <td className="px-3 py-2.5 text-center">
                      <Badge variant="outline" className="text-[10px]">
                        {r._count?.chiTietXuatKhos ?? 0} dòng
                      </Badge>
                    </td>
                    <td className="px-3 py-2.5 text-slate-500">
                      {r.nhanVien?.hoTen ?? r.maNV}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )
        )}
      </div>
    </div>
  )
}
