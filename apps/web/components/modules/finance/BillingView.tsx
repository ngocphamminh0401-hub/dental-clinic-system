'use client'

import { useState, useEffect, useMemo } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Loader2, Search, Receipt, Pill, Stethoscope, CheckCircle2, AlertCircle } from 'lucide-react'
import { format } from 'date-fns'
import { financeApi } from '@/lib/api'
import type { PhuongThucThanhToan } from '@/types/finance'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'

const fmt = (n: number) =>
  new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(n)

const PHUONG_THUC_LABELS: Record<PhuongThucThanhToan, string> = {
  TienMat: 'Tiền mặt',
  ChuyenKhoan: 'Chuyển khoản',
  The: 'Thẻ',
  Khac: 'Khác',
}

// Hardcoded demo staff ID — in production this comes from auth context
const STAFF_ID_DEMO = 'NV001'

interface Props {
  tab?: { params?: Record<string, unknown> }
  initialMaPK?: string
  onSuccess?: (maTT: string) => void
}

export function BillingView({ initialMaPK, onSuccess }: Props) {
  const qc = useQueryClient()
  const [maPKInput, setMaPKInput] = useState(initialMaPK ?? '')
  const [searchedMaPK, setSearchedMaPK] = useState(initialMaPK ?? '')

  // Form state
  const [giamGia, setGiamGia] = useState(0)
  const [lyDoGiamGia, setLyDoGiamGia] = useState('')
  const [soTienThu, setSoTienThu] = useState(0)
  const [phuongThuc, setPhuongThuc] = useState<PhuongThucThanhToan>('TienMat')
  const [ngayHenTra, setNgayHenTra] = useState('')
  const [ghiChu, setGhiChu] = useState('')

  const { data: draft, isFetching, error } = useQuery({
    queryKey: ['invoice-draft', searchedMaPK],
    queryFn: () => financeApi.generateDraft(searchedMaPK),
    enabled: searchedMaPK.length > 0,
    retry: false,
  })

  // Auto-fill soTienThu when draft loads
  useEffect(() => {
    if (draft) setSoTienThu(draft.tongTien - giamGia)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [draft])

  const thanhTienThuc = useMemo(
    () => Math.max(0, (draft?.tongTien ?? 0) - giamGia),
    [draft, giamGia],
  )
  const conLai = useMemo(
    () => Math.max(0, thanhTienThuc - soTienThu),
    [thanhTienThuc, soTienThu],
  )

  const mutation = useMutation({
    mutationFn: () =>
      financeApi.createInvoice({
        maPK: draft!.maPK,
        maNV: STAFF_ID_DEMO,
        tongTienDichVu: draft!.tongTienDichVu,
        tongTienThuoc: draft!.tongTienThuoc,
        giamGia,
        lyDoGiamGia: lyDoGiamGia || undefined,
        soTienThu,
        phuongThuc,
        ngayHenTra: ngayHenTra || undefined,
        ghiChu: ghiChu || undefined,
      }),
    onSuccess: (result) => {
      qc.invalidateQueries({ queryKey: ['invoices'] })
      qc.invalidateQueries({ queryKey: ['debts'] })
      onSuccess?.(result.maTT)
    },
  })

  const handleSearch = () => {
    const v = maPKInput.trim()
    if (v) setSearchedMaPK(v)
  }

  return (
    <div className="h-full flex flex-col">
      {/* Search bar */}
      <div className="p-3 border-b bg-white flex gap-2">
        <Input
          placeholder="Nhập mã phiếu khám (maPK)..."
          value={maPKInput}
          onChange={(e) => setMaPKInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
          className="max-w-xs h-8 text-xs"
        />
        <Button size="sm" onClick={handleSearch} disabled={isFetching} className="h-8">
          {isFetching ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Search className="h-3.5 w-3.5" />}
          <span className="ml-1.5">Tra cứu</span>
        </Button>
        {draft?.daCoHoaDon && (
          <Badge variant="secondary" className="text-amber-600 bg-amber-50 border-amber-200">
            Đã có hóa đơn {draft.maTT}
          </Badge>
        )}
      </div>

      {error && (
        <div className="m-3 p-3 rounded-md bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2">
          <AlertCircle className="h-4 w-4 shrink-0" />
          {(error as Error).message}
        </div>
      )}

      {mutation.isSuccess && (
        <div className="m-3 p-3 rounded-md bg-green-50 border border-green-200 text-green-700 text-xs flex items-center gap-2">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          Lưu hóa đơn thành công! Mã: <strong>{mutation.data?.maTT}</strong>
        </div>
      )}

      {!draft && !isFetching && !error && (
        <div className="flex-1 flex items-center justify-center text-slate-400">
          <div className="text-center">
            <Receipt className="h-12 w-12 mx-auto mb-2 opacity-20" />
            <p className="text-sm">Nhập mã phiếu khám để tạo hóa đơn</p>
          </div>
        </div>
      )}

      {draft && (
        <div className="flex-1 flex gap-0 overflow-hidden min-h-0">
          {/* ── Left: Invoice detail ── */}
          <div className="flex-1 overflow-y-auto p-4 border-r bg-slate-50 space-y-4">
            {/* Patient info */}
            <div className="bg-white rounded-lg p-3 border space-y-1">
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Bệnh nhân</p>
              <p className="font-semibold text-slate-800">{draft.benhNhan.hoTen}</p>
              <p className="text-xs text-slate-500">
                Mã BN: {draft.benhNhan.maBN} · ĐT: {draft.benhNhan.soDienThoai ?? '—'}
              </p>
              <p className="text-xs text-slate-500">
                Ngày khám: {format(new Date(draft.ngayKham), 'dd/MM/yyyy')} · Bác sĩ: {draft.nhanVien.hoTen}
              </p>
            </div>

            {/* Procedures */}
            {draft.chiTietDichVu.length > 0 && (
              <section>
                <div className="flex items-center gap-1.5 mb-2">
                  <Stethoscope className="h-3.5 w-3.5 text-emerald-600" />
                  <span className="text-xs font-semibold text-slate-700">Dịch vụ điều trị</span>
                </div>
                <table className="w-full text-xs">
                  <thead>
                    <tr className="text-slate-500 border-b">
                      <th className="text-left pb-1 font-medium">Dịch vụ</th>
                      <th className="text-center pb-1 font-medium w-10">SL</th>
                      <th className="text-right pb-1 font-medium w-24">Đơn giá</th>
                      <th className="text-right pb-1 font-medium w-24">Thành tiền</th>
                    </tr>
                  </thead>
                  <tbody>
                    {draft.chiTietDichVu.map((item, i) => (
                      <tr key={i} className="border-b border-slate-100">
                        <td className="py-1.5">
                          {item.ten}
                          {item.viTriRang && (
                            <span className="ml-1 text-slate-400">({item.viTriRang})</span>
                          )}
                        </td>
                        <td className="text-center py-1.5">{item.soLuong}</td>
                        <td className="text-right py-1.5">{fmt(item.donGia)}</td>
                        <td className="text-right py-1.5 font-medium">{fmt(item.thanhTien)}</td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot>
                    <tr className="text-emerald-700">
                      <td colSpan={3} className="pt-2 text-right font-semibold">Tổng dịch vụ</td>
                      <td className="pt-2 text-right font-bold">{fmt(draft.tongTienDichVu)}</td>
                    </tr>
                  </tfoot>
                </table>
              </section>
            )}

            {/* Medicines */}
            {draft.chiTietThuoc.length > 0 && (
              <section>
                <div className="flex items-center gap-1.5 mb-2">
                  <Pill className="h-3.5 w-3.5 text-blue-600" />
                  <span className="text-xs font-semibold text-slate-700">Thuốc</span>
                </div>
                <table className="w-full text-xs">
                  <thead>
                    <tr className="text-slate-500 border-b">
                      <th className="text-left pb-1 font-medium">Thuốc</th>
                      <th className="text-center pb-1 font-medium w-16">SL</th>
                      <th className="text-right pb-1 font-medium w-24">Đơn giá</th>
                      <th className="text-right pb-1 font-medium w-24">Thành tiền</th>
                    </tr>
                  </thead>
                  <tbody>
                    {draft.chiTietThuoc.map((item, i) => (
                      <tr key={i} className="border-b border-slate-100">
                        <td className="py-1.5">{item.ten}</td>
                        <td className="text-center py-1.5">
                          {item.soLuong} {item.donViTinh}
                        </td>
                        <td className="text-right py-1.5">{fmt(item.donGia)}</td>
                        <td className="text-right py-1.5 font-medium">{fmt(item.thanhTien)}</td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot>
                    <tr className="text-blue-700">
                      <td colSpan={3} className="pt-2 text-right font-semibold">Tổng thuốc</td>
                      <td className="pt-2 text-right font-bold">{fmt(draft.tongTienThuoc)}</td>
                    </tr>
                  </tfoot>
                </table>
              </section>
            )}

            {/* Grand total row */}
            <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 flex justify-between items-center">
              <span className="text-sm font-semibold text-amber-800">Tổng cộng</span>
              <span className="text-lg font-bold text-amber-700">{fmt(draft.tongTien)}</span>
            </div>
          </div>

          {/* ── Right: Payment form ── */}
          <div className="w-72 shrink-0 overflow-y-auto p-4 bg-white space-y-4">
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Thanh toán</p>

            <div className="space-y-1">
              <Label className="text-xs">Giảm giá (VNĐ)</Label>
              <Input
                type="number"
                min={0}
                max={draft.tongTien}
                value={giamGia}
                onChange={(e) => {
                  const v = Math.max(0, Math.min(draft.tongTien, Number(e.target.value)))
                  setGiamGia(v)
                  setSoTienThu(Math.max(0, draft.tongTien - v))
                }}
                className="h-8 text-xs"
              />
            </div>

            {giamGia > 0 && (
              <div className="space-y-1">
                <Label className="text-xs">Lý do giảm giá</Label>
                <Input
                  value={lyDoGiamGia}
                  onChange={(e) => setLyDoGiamGia(e.target.value)}
                  placeholder="Ghi rõ lý do..."
                  className="h-8 text-xs"
                />
              </div>
            )}

            {/* Summary block */}
            <div className="border rounded-lg p-3 space-y-1.5 text-xs bg-slate-50">
              <div className="flex justify-between">
                <span className="text-slate-500">Tổng tiền dịch vụ</span>
                <span>{fmt(draft.tongTienDichVu)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Tổng tiền thuốc</span>
                <span>{fmt(draft.tongTienThuoc)}</span>
              </div>
              {giamGia > 0 && (
                <div className="flex justify-between text-red-600">
                  <span>Giảm giá</span>
                  <span>- {fmt(giamGia)}</span>
                </div>
              )}
              <div className="flex justify-between font-semibold border-t pt-1.5 text-slate-800">
                <span>Phải thu</span>
                <span>{fmt(thanhTienThuc)}</span>
              </div>
            </div>

            <div className="space-y-1">
              <Label className="text-xs">Phương thức thanh toán</Label>
              <Select
                value={phuongThuc}
                onValueChange={(v) => setPhuongThuc(v as PhuongThucThanhToan)}
              >
                <SelectTrigger className="h-8 text-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {(Object.keys(PHUONG_THUC_LABELS) as PhuongThucThanhToan[]).map((k) => (
                    <SelectItem key={k} value={k} className="text-xs">
                      {PHUONG_THUC_LABELS[k]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1">
              <Label className="text-xs">Khách đã trả (VNĐ)</Label>
              <Input
                type="number"
                min={0}
                value={soTienThu}
                onChange={(e) => setSoTienThu(Math.max(0, Number(e.target.value)))}
                className="h-8 text-xs"
              />
            </div>

            {/* Real-time remaining balance */}
            <div
              className={cn(
                'rounded-lg p-3 border text-center transition-colors',
                conLai <= 0
                  ? 'bg-green-50 border-green-200'
                  : 'bg-amber-50 border-amber-200',
              )}
            >
              <p className="text-[10px] text-slate-500 mb-0.5">Còn lại</p>
              <p
                className={cn(
                  'text-2xl font-bold',
                  conLai <= 0 ? 'text-green-600' : 'text-amber-600',
                )}
              >
                {fmt(conLai)}
              </p>
              {conLai <= 0 && soTienThu - thanhTienThuc > 0 && (
                <p className="text-[10px] text-green-600 mt-0.5">
                  Tiền thừa: {fmt(soTienThu - thanhTienThuc)}
                </p>
              )}
            </div>

            {conLai > 0 && (
              <div className="space-y-1">
                <Label className="text-xs">Ngày hẹn trả nợ</Label>
                <Input
                  type="date"
                  value={ngayHenTra}
                  onChange={(e) => setNgayHenTra(e.target.value)}
                  className="h-8 text-xs"
                />
              </div>
            )}

            <div className="space-y-1">
              <Label className="text-xs">Ghi chú</Label>
              <Input
                value={ghiChu}
                onChange={(e) => setGhiChu(e.target.value)}
                placeholder="Tuỳ chọn..."
                className="h-8 text-xs"
              />
            </div>

            <Button
              className="w-full"
              size="sm"
              disabled={
                !draft ||
                draft.daCoHoaDon ||
                mutation.isPending ||
                soTienThu < 0
              }
              onClick={() => mutation.mutate()}
            >
              {mutation.isPending && <Loader2 className="h-3.5 w-3.5 animate-spin mr-1.5" />}
              {draft.daCoHoaDon ? 'Đã có hóa đơn' : 'Xác nhận & Lưu hóa đơn'}
            </Button>

            {mutation.isError && (
              <p className="text-xs text-red-600 text-center">
                {(mutation.error as Error).message}
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
