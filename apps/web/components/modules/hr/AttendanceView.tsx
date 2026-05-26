'use client'

import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Loader2, RefreshCw, CheckCircle, XCircle, Clock } from 'lucide-react'
import { format } from 'date-fns'
import { hrApi } from '@/lib/api'
import type { AttendanceItem, LeaveItem } from '@/types/hr'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'

const ATTENDANCE_BADGE: Record<string, string> = {
  HopLe: 'bg-green-100 text-green-700 border-green-200',
  DiMuon: 'bg-red-100 text-red-700 border-red-200',
  VeSom: 'bg-amber-100 text-amber-700 border-amber-200',
}
const ATTENDANCE_LABEL: Record<string, string> = {
  HopLe: 'Hợp lệ', DiMuon: 'Đi muộn', VeSom: 'Về sớm',
}

const LEAVE_BADGE: Record<string, string> = {
  ChoDuyet: 'bg-amber-100 text-amber-700 border-amber-200',
  DaDuyet: 'bg-green-100 text-green-700 border-green-200',
  TuChoi: 'bg-red-100 text-red-700 border-red-200',
}
const LEAVE_LABEL: Record<string, string> = { ChoDuyet: 'Chờ duyệt', DaDuyet: 'Đã duyệt', TuChoi: 'Từ chối' }
const LOAI_PHEP: Record<string, string> = { PhepNam: 'Phép năm', PhepBenh: 'Phép bệnh', KhongLuong: 'Không lương' }

type InnerTab = 'attendance' | 'leaves'

export function AttendanceView() {
  const qc = useQueryClient()
  const [tab, setTab] = useState<InnerTab>('attendance')

  // Attendance state
  const [attPage, setAttPage] = useState(1)
  const now = new Date()
  const [filterThang, setFilterThang] = useState(now.getMonth() + 1)
  const [filterNam, setFilterNam] = useState(now.getFullYear())

  // Leaves state
  const [leaveFilter, setLeaveFilter] = useState<string>('ChoDuyet')
  const [leavePage, setLeavePage] = useState(1)

  const { data: attData, isLoading: attLoading, refetch: attRefetch } = useQuery({
    queryKey: ['hr-attendance', filterThang, filterNam, attPage],
    queryFn: () => hrApi.listAttendance({ thang: filterThang, nam: filterNam, page: attPage }),
    enabled: tab === 'attendance',
  })

  const { data: leaveData, isLoading: leaveLoading, refetch: leaveRefetch } = useQuery({
    queryKey: ['hr-leaves', leaveFilter, leavePage],
    queryFn: () => hrApi.listLeaves({ trangThaiDuyet: leaveFilter || undefined, page: leavePage }),
    enabled: tab === 'leaves',
  })

  const approveMutation = useMutation({
    mutationFn: ({ maNP, action }: { maNP: string; action: 'DaDuyet' | 'TuChoi' }) =>
      hrApi.approveLeave(maNP, { trangThaiDuyet: action }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['hr-leaves'] }),
  })

  const LIMIT = 30
  const attTotalPages = attData ? Math.ceil(attData.total / LIMIT) : 1
  const leaveTotalPages = leaveData ? Math.ceil(leaveData.total / LIMIT) : 1

  return (
    <div className="h-full flex flex-col">
      {/* Tab bar */}
      <div className="bg-white border-b px-3 pt-2 flex items-center gap-0">
        {([['attendance', 'Chấm công'], ['leaves', 'Đơn nghỉ phép']] as const).map(([id, label]) => (
          <button
            key={id}
            onClick={() => setTab(id)}
            className={cn(
              'px-4 py-1.5 text-xs font-medium rounded-t border border-b-0 mr-0.5 transition-colors',
              tab === id
                ? 'bg-slate-50 border-slate-300 text-slate-800'
                : 'bg-slate-100 border-slate-200 text-slate-500 hover:bg-white hover:text-slate-700',
            )}
          >
            {label}
            {id === 'leaves' && leaveFilter === 'ChoDuyet' && leaveData && leaveData.total > 0 && (
              <span className="ml-1.5 bg-amber-500 text-white text-[9px] px-1 rounded-full">{leaveData.total}</span>
            )}
          </button>
        ))}
      </div>

      {/* ─── Tab 1: Attendance ───────────────────────────────────────────── */}
      {tab === 'attendance' && (
        <div className="flex-1 flex flex-col">
          <div className="bg-white border-b px-3 py-2 flex items-center gap-2 text-xs">
            <span className="text-slate-500">Tháng:</span>
            <select
              value={filterThang}
              onChange={(e) => { setFilterThang(Number(e.target.value)); setAttPage(1) }}
              className="h-7 text-xs border border-slate-200 rounded px-2 focus:outline-none focus:ring-1 focus:ring-slate-400"
            >
              {Array.from({ length: 12 }, (_, i) => (
                <option key={i + 1} value={i + 1}>Tháng {i + 1}</option>
              ))}
            </select>
            <select
              value={filterNam}
              onChange={(e) => { setFilterNam(Number(e.target.value)); setAttPage(1) }}
              className="h-7 text-xs border border-slate-200 rounded px-2 focus:outline-none focus:ring-1 focus:ring-slate-400"
            >
              {[2023, 2024, 2025, 2026].map((y) => <option key={y} value={y}>{y}</option>)}
            </select>
            <Button size="sm" variant="ghost" className="h-6 px-2 ml-auto" onClick={() => attRefetch()}>
              <RefreshCw className="h-3 w-3" />
            </Button>
            <span className="text-[10px] text-slate-400">{attData?.total ?? 0} bản ghi</span>
          </div>

          <div className="flex-1 overflow-auto">
            {attLoading ? (
              <div className="flex items-center justify-center h-32 text-slate-400">
                <Loader2 className="h-5 w-5 animate-spin mr-2" /><span className="text-sm">Đang tải...</span>
              </div>
            ) : !attData?.items.length ? (
              <div className="flex items-center justify-center h-32 text-slate-400 text-sm">Không có dữ liệu chấm công</div>
            ) : (
              <table className="w-full text-xs">
                <thead className="sticky top-0 bg-slate-100 border-b z-10">
                  <tr>
                    <th className="text-left px-4 py-2.5 font-semibold text-slate-600">Nhân viên</th>
                    <th className="text-center px-3 py-2.5 font-semibold text-slate-600 w-28">Ngày</th>
                    <th className="text-center px-3 py-2.5 font-semibold text-slate-600 w-24">Vào</th>
                    <th className="text-center px-3 py-2.5 font-semibold text-slate-600 w-24">Ra</th>
                    <th className="text-center px-3 py-2.5 font-semibold text-slate-600 w-24">Trạng thái</th>
                    <th className="text-left px-3 py-2.5 font-semibold text-slate-600">Ghi chú</th>
                  </tr>
                </thead>
                <tbody>
                  {attData.items.map((att: AttendanceItem) => (
                    <tr key={att.maCC} className={cn(
                      'border-b transition-colors hover:brightness-95',
                      att.trangThai === 'DiMuon' ? 'bg-red-50' : att.trangThai === 'VeSom' ? 'bg-amber-50' : '',
                    )}>
                      <td className="px-4 py-2.5 font-medium text-slate-800">
                        {att.nhanVien?.hoTen ?? att.maNV}
                      </td>
                      <td className="px-3 py-2.5 text-center text-slate-600">
                        {format(new Date(att.ngayChamCong), 'dd/MM/yyyy')}
                      </td>
                      <td className="px-3 py-2.5 text-center font-mono text-slate-600">
                        {att.gioVao ? format(new Date(att.gioVao), 'HH:mm') : <span className="text-slate-300">—</span>}
                      </td>
                      <td className="px-3 py-2.5 text-center font-mono text-slate-600">
                        {att.gioRa ? format(new Date(att.gioRa), 'HH:mm') : <span className="text-slate-300">—</span>}
                      </td>
                      <td className="px-3 py-2.5 text-center">
                        <Badge variant="outline" className={cn('text-[10px]', ATTENDANCE_BADGE[att.trangThai])}>
                          {ATTENDANCE_LABEL[att.trangThai]}
                        </Badge>
                      </td>
                      <td className="px-3 py-2.5 text-slate-500">{att.ghiChu ?? '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>

          {attData && attData.total > LIMIT && (
            <div className="border-t bg-white px-4 py-2 flex items-center justify-between">
              <span className="text-xs text-slate-500">Trang {attPage}/{attTotalPages}</span>
              <div className="flex gap-1">
                <Button size="sm" variant="outline" className="h-6 px-2 text-xs"
                  disabled={attPage <= 1} onClick={() => setAttPage((p) => p - 1)}>← Trước</Button>
                <Button size="sm" variant="outline" className="h-6 px-2 text-xs"
                  disabled={attPage >= attTotalPages} onClick={() => setAttPage((p) => p + 1)}>Tiếp →</Button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ─── Tab 2: Leave requests ───────────────────────────────────────── */}
      {tab === 'leaves' && (
        <div className="flex-1 flex flex-col">
          <div className="bg-white border-b px-3 py-2 flex items-center gap-2 text-xs">
            {['', 'ChoDuyet', 'DaDuyet', 'TuChoi'].map((v) => (
              <button
                key={v}
                onClick={() => { setLeaveFilter(v); setLeavePage(1) }}
                className={cn(
                  'px-3 py-1 rounded transition-colors text-xs',
                  leaveFilter === v
                    ? 'bg-slate-800 text-white'
                    : 'text-slate-500 hover:bg-slate-100',
                )}
              >
                {v === '' ? 'Tất cả' : LEAVE_LABEL[v]}
              </button>
            ))}
            <Button size="sm" variant="ghost" className="h-6 px-2 ml-auto" onClick={() => leaveRefetch()}>
              <RefreshCw className="h-3 w-3" />
            </Button>
            <span className="text-[10px] text-slate-400">{leaveData?.total ?? 0} đơn</span>
          </div>

          <div className="flex-1 overflow-auto">
            {leaveLoading ? (
              <div className="flex items-center justify-center h-32 text-slate-400">
                <Loader2 className="h-5 w-5 animate-spin mr-2" /><span className="text-sm">Đang tải...</span>
              </div>
            ) : !leaveData?.items.length ? (
              <div className="flex items-center justify-center h-32 text-slate-400 text-sm">Không có đơn nghỉ phép</div>
            ) : (
              <table className="w-full text-xs">
                <thead className="sticky top-0 bg-slate-100 border-b z-10">
                  <tr>
                    <th className="text-left px-4 py-2.5 font-semibold text-slate-600">Nhân viên</th>
                    <th className="text-center px-3 py-2.5 font-semibold text-slate-600 w-24">Loại phép</th>
                    <th className="text-center px-3 py-2.5 font-semibold text-slate-600 w-28">Từ ngày</th>
                    <th className="text-center px-3 py-2.5 font-semibold text-slate-600 w-28">Đến ngày</th>
                    <th className="text-left px-3 py-2.5 font-semibold text-slate-600">Lý do</th>
                    <th className="text-center px-3 py-2.5 font-semibold text-slate-600 w-24">Trạng thái</th>
                    <th className="text-center px-3 py-2.5 font-semibold text-slate-600 w-36">Thao tác</th>
                  </tr>
                </thead>
                <tbody>
                  {leaveData.items.map((leave: LeaveItem) => (
                    <tr key={leave.maNP} className="border-b hover:bg-slate-50">
                      <td className="px-4 py-2.5 font-medium text-slate-800">
                        <div>{leave.nhanVien?.hoTen ?? leave.maNV}</div>
                        <div className="text-[10px] text-slate-400">{leave.nhanVien?.chucVu}</div>
                      </td>
                      <td className="px-3 py-2.5 text-center">
                        <Badge variant="outline" className="text-[10px] text-slate-600">{LOAI_PHEP[leave.loaiPhep]}</Badge>
                      </td>
                      <td className="px-3 py-2.5 text-center text-slate-600">
                        {format(new Date(leave.tuNgay), 'dd/MM/yyyy')}
                      </td>
                      <td className="px-3 py-2.5 text-center text-slate-600">
                        {format(new Date(leave.denNgay), 'dd/MM/yyyy')}
                      </td>
                      <td className="px-3 py-2.5 text-slate-500 max-w-xs">
                        <span className="line-clamp-2">{leave.lyDo ?? '—'}</span>
                      </td>
                      <td className="px-3 py-2.5 text-center">
                        <Badge variant="outline" className={cn('text-[10px]', LEAVE_BADGE[leave.trangThaiDuyet])}>
                          {LEAVE_LABEL[leave.trangThaiDuyet]}
                        </Badge>
                      </td>
                      <td className="px-3 py-2.5 text-center">
                        {leave.trangThaiDuyet === 'ChoDuyet' ? (
                          <div className="flex items-center justify-center gap-1">
                            <Button
                              size="sm"
                              className="h-6 px-2 text-[10px] bg-green-600 hover:bg-green-700"
                              disabled={approveMutation.isPending}
                              onClick={() => approveMutation.mutate({ maNP: leave.maNP, action: 'DaDuyet' })}
                            >
                              <CheckCircle className="h-3 w-3 mr-0.5" />Duyệt
                            </Button>
                            <Button
                              size="sm"
                              variant="destructive"
                              className="h-6 px-2 text-[10px]"
                              disabled={approveMutation.isPending}
                              onClick={() => approveMutation.mutate({ maNP: leave.maNP, action: 'TuChoi' })}
                            >
                              <XCircle className="h-3 w-3 mr-0.5" />Từ chối
                            </Button>
                          </div>
                        ) : (
                          <div className="flex items-center justify-center gap-1 text-[10px] text-slate-400">
                            <Clock className="h-3 w-3" />Đã xử lý
                          </div>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>

          {leaveData && leaveData.total > LIMIT && (
            <div className="border-t bg-white px-4 py-2 flex items-center justify-between">
              <span className="text-xs text-slate-500">Trang {leavePage}/{leaveTotalPages}</span>
              <div className="flex gap-1">
                <Button size="sm" variant="outline" className="h-6 px-2 text-xs"
                  disabled={leavePage <= 1} onClick={() => setLeavePage((p) => p - 1)}>← Trước</Button>
                <Button size="sm" variant="outline" className="h-6 px-2 text-xs"
                  disabled={leavePage >= leaveTotalPages} onClick={() => setLeavePage((p) => p + 1)}>Tiếp →</Button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
