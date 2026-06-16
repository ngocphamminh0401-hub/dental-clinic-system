'use client'

import { Calendar, User, Clipboard, AlertTriangle, ChevronDown, ChevronUp } from 'lucide-react'
import { useState } from 'react'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'
import type { PhieuKham, TrangThaiDieuTri } from '@/types/patient'

interface PatientTimelineTabProps {
  phieuKhams: PhieuKham[]
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function formatDateTime(dt: string): { date: string; time: string } {
  const d = new Date(dt)
  return {
    date: d.toLocaleDateString('vi-VN', { day: '2-digit', month: 'long', year: 'numeric' }),
    time: d.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }),
  }
}

const STATUS_CONFIG: Record<TrangThaiDieuTri, { label: string; cls: string }> = {
  DaThucHien:   { label: 'Đã thực hiện', cls: 'bg-green-100 text-green-700' },
  ChuaThucHien: { label: 'Chờ thực hiện', cls: 'bg-yellow-100 text-yellow-700' },
  HuyBo:        { label: 'Hủy bỏ', cls: 'bg-slate-100 text-slate-500 line-through' },
}

function formatCurrency(n: number): string {
  return n.toLocaleString('vi-VN') + ' ₫'
}

// ─── TimelineItem ─────────────────────────────────────────────────────────────

function TimelineItem({ phieu, isLast }: { phieu: PhieuKham; isLast: boolean }) {
  const [expanded, setExpanded] = useState(false)
  const { date, time } = formatDateTime(phieu.ngayKham)
  const totalThanhTien = phieu.chiTietDieuTris.reduce((s, c) => s + c.thanhTien, 0)

  return (
    <div className="relative flex gap-4">
      {/* Vertical line */}
      {!isLast && (
        <div className="absolute left-4 top-8 bottom-0 w-px bg-slate-200" />
      )}

      {/* Timeline dot */}
      <div className="relative shrink-0 w-8 h-8 rounded-full bg-blue-100 border-2 border-blue-400
                      flex items-center justify-center z-10 mt-0.5">
        <Calendar className="w-3.5 h-3.5 text-blue-600" />
      </div>

      {/* Card */}
      <div className="flex-1 pb-6">
        <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">

          {/* Card header */}
          <div
            className="flex items-start justify-between p-3 cursor-pointer select-none
                        hover:bg-slate-50 transition-colors"
            onClick={() => setExpanded((v) => !v)}
          >
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-xs font-bold text-slate-800">{date}</span>
                <span className="text-[10px] text-slate-400 font-mono">{time}</span>
                <span className="font-mono text-[10px] text-slate-300">{phieu.maPK}</span>
              </div>
              <div className="flex items-center gap-1 mt-0.5 text-[11px] text-slate-500">
                <User className="w-3 h-3 shrink-0" />
                <span>{phieu.nhanVien.hoTen}</span>
                <span className="text-slate-300">·</span>
                <span className="text-slate-400">{phieu.nhanVien.chucVu}</span>
              </div>
            </div>
            {expanded ? (
              <ChevronUp className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
            ) : (
              <ChevronDown className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
            )}
          </div>

          {/* Tóm tắt thủ thuật & chẩn đoán (luôn hiển thị) */}
          <div className="px-3 pb-3 border-t border-slate-100">
            <div className="mt-2 space-y-2">
              {/* Tên thủ thuật — hiện trực tiếp không cần expand */}
              {phieu.chiTietDieuTris.length > 0 && (
                <div className="flex flex-wrap gap-1">
                  {phieu.chiTietDieuTris.slice(0, 3).map((ct) => (
                    <span
                      key={ct.maCTDT}
                      className={cn(
                        'px-2 py-0.5 rounded-full text-[10px] font-medium border',
                        ct.trangThai === 'DaThucHien'
                          ? 'bg-green-50 text-green-700 border-green-200'
                          : ct.trangThai === 'HuyBo'
                            ? 'bg-slate-100 text-slate-400 border-slate-200 line-through'
                            : 'bg-yellow-50 text-yellow-700 border-yellow-200',
                      )}
                    >
                      {ct.thuThuat.tenThuThuat}
                      {ct.viTriRang ? ` (${ct.viTriRang})` : ''}
                    </span>
                  ))}
                  {phieu.chiTietDieuTris.length > 3 && (
                    <span className="px-2 py-0.5 rounded-full text-[10px] text-slate-400 border border-slate-200">
                      +{phieu.chiTietDieuTris.length - 3}
                    </span>
                  )}
                </div>
              )}
              {phieu.trieuChung && (
                <div>
                  <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-wide mb-0.5">
                    Triệu chứng
                  </p>
                  <p className="text-xs text-slate-600 leading-relaxed">{phieu.trieuChung}</p>
                </div>
              )}
              {phieu.chuanDoan && (
                <div>
                  <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-wide mb-0.5">
                    Chẩn đoán
                  </p>
                  <p className="text-xs font-semibold text-slate-800 leading-relaxed">
                    {phieu.chuanDoan}
                  </p>
                </div>
              )}
              {phieu.viTriRangDieuTri && (
                <div className="flex items-center gap-1.5">
                  <span className="text-[10px] font-semibold text-slate-400">Vị trí răng:</span>
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full
                                   bg-blue-50 text-blue-700 text-[10px] font-bold border border-blue-200">
                    {phieu.viTriRangDieuTri}
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Expanded: Chi tiết điều trị + lưu ý */}
          {expanded && (
            <div className="border-t border-slate-100">

              {/* Chi tiết thủ thuật */}
              {phieu.chiTietDieuTris.length > 0 && (
                <div className="p-3">
                  <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-wide mb-2">
                    Chi tiết điều trị
                  </p>
                  <div className="space-y-1.5">
                    {phieu.chiTietDieuTris.map((ct) => (
                      <div
                        key={ct.maCTDT}
                        className="flex items-center justify-between gap-2 text-xs py-1.5
                                   border-b border-slate-50 last:border-0"
                      >
                        <div className="flex items-center gap-2 flex-1 min-w-0">
                          <span className={cn(
                            'shrink-0 px-1.5 py-0.5 rounded text-[9px] font-semibold',
                            STATUS_CONFIG[ct.trangThai].cls,
                          )}>
                            {STATUS_CONFIG[ct.trangThai].label}
                          </span>
                          <span className="text-slate-700 truncate">
                            {ct.thuThuat.tenThuThuat}
                          </span>
                          {ct.viTriRang && (
                            <span className="text-slate-400 shrink-0 text-[10px]">
                              ({ct.viTriRang})
                            </span>
                          )}
                        </div>
                        <span className="shrink-0 font-mono text-slate-600 text-[11px]">
                          {formatCurrency(ct.thanhTien)}
                        </span>
                      </div>
                    ))}
                  </div>
                  <div className="flex justify-end mt-2 pt-2 border-t border-slate-100">
                    <span className="text-xs font-bold text-slate-700">
                      Tổng: {formatCurrency(totalThanhTien)}
                    </span>
                  </div>
                </div>
              )}

              {/* Kế hoạch điều trị */}
              {phieu.keHoachDieuTri && (
                <div className="px-3 pb-3 border-t border-slate-100">
                  <div className="flex items-start gap-1.5 mt-2">
                    <Clipboard className="w-3 h-3 text-slate-400 shrink-0 mt-0.5" />
                    <div>
                      <p className="text-[10px] font-semibold text-slate-400 uppercase">Kế hoạch</p>
                      <p className="text-xs text-slate-600 leading-relaxed mt-0.5">
                        {phieu.keHoachDieuTri}
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* Lưu ý đặc biệt */}
              {phieu.luuY && (
                <div className="mx-3 mb-3 p-2.5 rounded-lg bg-amber-50 border border-amber-200">
                  <div className="flex items-start gap-1.5">
                    <AlertTriangle className="w-3.5 h-3.5 text-amber-500 shrink-0 mt-0.5" />
                    <div>
                      <p className="text-[10px] font-bold text-amber-700 uppercase">Lưu ý</p>
                      <p className="text-xs text-amber-700 leading-relaxed mt-0.5">{phieu.luuY}</p>
                    </div>
                  </div>
                </div>
              )}

              {/* Ngày tái khám */}
              {phieu.ngayTaiKham && (
                <div className="px-3 pb-3 flex items-center gap-1.5 text-[11px] text-blue-600">
                  <Calendar className="w-3 h-3" />
                  <span className="font-medium">
                    Tái khám: {new Date(phieu.ngayTaiKham).toLocaleDateString('vi-VN')}
                  </span>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

// ─── PatientTimelineTab ───────────────────────────────────────────────────────

export function PatientTimelineTab({ phieuKhams }: PatientTimelineTabProps) {
  if (phieuKhams.length === 0) {
    return (
      <div className="h-full flex items-center justify-center">
        <div className="text-center space-y-2">
          <Calendar className="w-10 h-10 text-slate-200 mx-auto" />
          <p className="text-sm text-slate-400">Chưa có lần khám nào được ghi nhận</p>
        </div>
      </div>
    )
  }

  return (
    <ScrollArea className="h-full">
      <div className="p-4">
        <div className="flex items-center gap-2 mb-4">
          <span className="text-xs font-bold text-slate-500 uppercase tracking-widest">
            Lịch sử điều trị
          </span>
          <Badge variant="secondary" className="text-[10px] h-4 px-1.5">
            {phieuKhams.length} lần khám
          </Badge>
        </div>

        <div>
          {phieuKhams.map((phieu, i) => (
            <TimelineItem
              key={phieu.maPK}
              phieu={phieu}
              isLast={i === phieuKhams.length - 1}
            />
          ))}
        </div>
      </div>
    </ScrollArea>
  )
}
