'use client'

import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Loader2, Landmark, CheckCircle2, AlertTriangle } from 'lucide-react'
import { format } from 'date-fns'
import { financeApi } from '@/lib/api'
import type { CongNoItem, PhuongThucThanhToan } from '@/types/finance'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog'
import { cn } from '@/lib/utils'

const fmt = (n: number) =>
  new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(n)

const STAFF_ID_DEMO = 'NV001'

const TRANG_THAI_CONFIG: Record<string, { label: string; className: string }> = {
  ChuaThu: { label: 'Chưa thu', className: 'bg-amber-50 text-amber-700 border-amber-200' },
  QuaHan: { label: 'Quá hạn', className: 'bg-red-50 text-red-700 border-red-200' },
  DaThu: { label: 'Đã thu', className: 'bg-green-50 text-green-700 border-green-200' },
}

const PHUONG_THUC_LABELS: Record<string, string> = {
  TienMat: 'Tiền mặt',
  ChuyenKhoan: 'Chuyển khoản',
  The: 'Thẻ',
  Khac: 'Khác',
}

export function DebtManagementView() {
  const qc = useQueryClient()
  const [filterStatus, setFilterStatus] = useState<string>('all')
  const [collectTarget, setCollectTarget] = useState<CongNoItem | null>(null)

  // Collect debt form state
  const [soTien, setSoTien] = useState(0)
  const [phuongThuc, setPhuongThuc] = useState<PhuongThucThanhToan>('TienMat')
  const [ghiChu, setGhiChu] = useState('')

  const { data, isLoading, refetch } = useQuery({
    queryKey: ['debts', filterStatus],
    queryFn: () =>
      financeApi.listDebts({
        trangThai: filterStatus === 'all' ? undefined : filterStatus,
        limit: 50,
      }),
  })

  const mutation = useMutation({
    mutationFn: () =>
      financeApi.collectPayment(collectTarget!.maTT, {
        maNV: STAFF_ID_DEMO,
        soTien,
        phuongThuc,
        ghiChu: ghiChu || undefined,
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['debts'] })
      qc.invalidateQueries({ queryKey: ['invoices'] })
      setCollectTarget(null)
      setSoTien(0)
      setGhiChu('')
    },
  })

  const openCollect = (cn: CongNoItem) => {
    setCollectTarget(cn)
    setSoTien(cn.soTienNo)
    setPhuongThuc('TienMat')
    setGhiChu('')
    mutation.reset()
  }

  const isOverdue = (cn: CongNoItem) => {
    if (!cn.ngayHen) return false
    return new Date(cn.ngayHen) < new Date() && cn.trangThai !== 'DaThu'
  }

  return (
    <div className="h-full flex flex-col">
      {/* Toolbar */}
      <div className="p-3 border-b bg-white flex items-center gap-3">
        <Landmark className="h-4 w-4 text-amber-600" />
        <span className="text-sm font-semibold text-slate-700">Quản lý Công nợ</span>
        <div className="ml-auto flex items-center gap-2">
          <Label className="text-xs text-slate-500">Lọc:</Label>
          <Select value={filterStatus} onValueChange={setFilterStatus}>
            <SelectTrigger className="h-7 text-xs w-36">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all" className="text-xs">Tất cả nợ</SelectItem>
              <SelectItem value="ChuaThu" className="text-xs">Chưa thu</SelectItem>
              <SelectItem value="QuaHan" className="text-xs">Quá hạn</SelectItem>
            </SelectContent>
          </Select>
          <Button size="sm" variant="outline" onClick={() => refetch()} className="h-7 text-xs">
            Tải lại
          </Button>
        </div>
      </div>

      {/* Table */}
      <div className="flex-1 overflow-auto">
        {isLoading ? (
          <div className="h-full flex items-center justify-center text-slate-400">
            <Loader2 className="h-6 w-6 animate-spin mr-2" />
            <span className="text-sm">Đang tải...</span>
          </div>
        ) : !data?.items.length ? (
          <div className="h-full flex flex-col items-center justify-center text-slate-400 gap-2">
            <CheckCircle2 className="h-10 w-10 opacity-20" />
            <p className="text-sm">Không có công nợ nào</p>
          </div>
        ) : (
          <table className="w-full text-xs">
            <thead className="sticky top-0 bg-slate-100 border-b z-10">
              <tr>
                <th className="text-left px-4 py-2.5 font-semibold text-slate-600">Bệnh nhân</th>
                <th className="text-left px-3 py-2.5 font-semibold text-slate-600">Mã hóa đơn</th>
                <th className="text-right px-3 py-2.5 font-semibold text-slate-600">Số tiền nợ</th>
                <th className="text-center px-3 py-2.5 font-semibold text-slate-600">Ngày phát sinh</th>
                <th className="text-center px-3 py-2.5 font-semibold text-slate-600">Hẹn trả</th>
                <th className="text-center px-3 py-2.5 font-semibold text-slate-600">Trạng thái</th>
                <th className="px-3 py-2.5" />
              </tr>
            </thead>
            <tbody>
              {data.items.map((cn) => {
                const overdue = isOverdue(cn)
                const cfg = TRANG_THAI_CONFIG[overdue ? 'QuaHan' : cn.trangThai]
                const benhNhan = cn.thanhToan?.phieuKham?.benhNhan

                return (
                  <tr
                    key={cn.maCN}
                    className={cn.trangThai === 'DaThu' ? 'opacity-50' : 'hover:bg-slate-50'}
                  >
                    <td className="px-4 py-2.5 border-b">
                      <p className="font-medium text-slate-800">
                        {benhNhan?.hoTen ?? '—'}
                      </p>
                      <p className="text-slate-400">{benhNhan?.soDienThoai ?? ''}</p>
                    </td>
                    <td className="px-3 py-2.5 border-b font-mono text-slate-600">
                      {cn.maTT}
                    </td>
                    <td className="px-3 py-2.5 border-b text-right font-bold text-red-600">
                      {fmt(cn.soTienNo)}
                    </td>
                    <td className="px-3 py-2.5 border-b text-center text-slate-500">
                      {format(new Date(cn.ngayPhatSinh), 'dd/MM/yyyy')}
                    </td>
                    <td className="px-3 py-2.5 border-b text-center">
                      {cn.ngayHen ? (
                        <span className={overdue ? 'text-red-600 font-medium' : 'text-slate-500'}>
                          {overdue && <AlertTriangle className="inline h-3 w-3 mr-0.5 -mt-0.5" />}
                          {format(new Date(cn.ngayHen), 'dd/MM/yyyy')}
                        </span>
                      ) : (
                        <span className="text-slate-300">—</span>
                      )}
                    </td>
                    <td className="px-3 py-2.5 border-b text-center">
                      <Badge
                        variant="outline"
                        className={cn.trangThai !== 'DaThu' && overdue
                          ? TRANG_THAI_CONFIG.QuaHan.className
                          : cfg?.className}
                      >
                        {overdue && cn.trangThai !== 'DaThu' ? 'Quá hạn' : cfg?.label}
                      </Badge>
                    </td>
                    <td className="px-3 py-2.5 border-b text-center">
                      {cn.trangThai !== 'DaThu' && (
                        <Button
                          size="sm"
                          className="h-6 text-[11px] px-2"
                          onClick={() => openCollect(cn)}
                        >
                          Thu nợ
                        </Button>
                      )}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        )}
      </div>

      {/* Summary footer */}
      {data && data.items.length > 0 && (
        <div className="border-t p-3 bg-white flex items-center justify-between text-xs text-slate-500">
          <span>{data.total} bản ghi</span>
          <span className="font-semibold text-red-600">
            Tổng nợ chưa thu:{' '}
            {fmt(
              data.items
                .filter((c) => c.trangThai !== 'DaThu')
                .reduce((s, c) => s + c.soTienNo, 0),
            )}
          </span>
        </div>
      )}

      {/* Collect dialog */}
      <Dialog open={!!collectTarget} onOpenChange={(o) => !o && setCollectTarget(null)}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle className="text-base">Thu nợ</DialogTitle>
          </DialogHeader>

          {collectTarget && (
            <div className="space-y-4 py-1">
              <div className="bg-slate-50 rounded-md p-3 text-xs space-y-1">
                <p className="text-slate-500">
                  Bệnh nhân:{' '}
                  <strong className="text-slate-800">
                    {collectTarget.thanhToan?.phieuKham?.benhNhan?.hoTen ?? '—'}
                  </strong>
                </p>
                <p className="text-slate-500">
                  Hóa đơn: <span className="font-mono">{collectTarget.maTT}</span>
                </p>
                <p className="text-red-600 font-semibold">
                  Số nợ hiện tại: {fmt(collectTarget.soTienNo)}
                </p>
              </div>

              <div className="space-y-1">
                <Label className="text-xs">Số tiền thu (VNĐ)</Label>
                <Input
                  type="number"
                  min={1}
                  max={collectTarget.soTienNo}
                  value={soTien}
                  onChange={(e) =>
                    setSoTien(
                      Math.min(collectTarget.soTienNo, Math.max(0, Number(e.target.value))),
                    )
                  }
                  className="h-8 text-xs"
                />
              </div>

              <div className="space-y-1">
                <Label className="text-xs">Phương thức</Label>
                <Select
                  value={phuongThuc}
                  onValueChange={(v) => setPhuongThuc(v as PhuongThucThanhToan)}
                >
                  <SelectTrigger className="h-8 text-xs">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(PHUONG_THUC_LABELS).map(([k, v]) => (
                      <SelectItem key={k} value={k} className="text-xs">
                        {v}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1">
                <Label className="text-xs">Ghi chú</Label>
                <Input
                  value={ghiChu}
                  onChange={(e) => setGhiChu(e.target.value)}
                  placeholder="Tuỳ chọn..."
                  className="h-8 text-xs"
                />
              </div>

              {/* Remaining after this payment */}
              <div
                className={cn(
                  'rounded-md p-2 text-xs text-center border',
                  collectTarget.soTienNo - soTien <= 0
                    ? 'bg-green-50 border-green-200 text-green-700'
                    : 'bg-amber-50 border-amber-200 text-amber-700',
                )}
              >
                Còn lại sau thu:{' '}
                <strong>{fmt(Math.max(0, collectTarget.soTienNo - soTien))}</strong>
              </div>

              {mutation.isError && (
                <p className="text-xs text-red-600 text-center">
                  {(mutation.error as Error).message}
                </p>
              )}
            </div>
          )}

          <DialogFooter>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setCollectTarget(null)}
              className="text-xs"
            >
              Hủy
            </Button>
            <Button
              size="sm"
              disabled={soTien <= 0 || mutation.isPending}
              onClick={() => mutation.mutate()}
              className="text-xs"
            >
              {mutation.isPending && <Loader2 className="h-3.5 w-3.5 animate-spin mr-1" />}
              Xác nhận thu
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
