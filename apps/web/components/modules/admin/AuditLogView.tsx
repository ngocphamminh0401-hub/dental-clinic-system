'use client'

import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Loader2, RefreshCw, ChevronDown, ChevronRight } from 'lucide-react'
import { format } from 'date-fns'
import { adminApi } from '@/lib/api'
import type { SystemLogItem } from '@/types/admin'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { cn } from '@/lib/utils'

const ACTION_COLORS: Record<string, string> = {
  CREATE: 'bg-green-100 text-green-700 border-green-200',
  UPDATE: 'bg-blue-100 text-blue-700 border-blue-200',
  DELETE: 'bg-red-100 text-red-700 border-red-200',
  LOGIN: 'bg-slate-100 text-slate-600 border-slate-200',
}

function DetailCell({ details }: { details?: Record<string, unknown> }) {
  const [open, setOpen] = useState(false)
  if (!details) return <span className="text-slate-300">—</span>

  const summary = details.url
    ? String(details.url)
    : details.responseId
    ? `ID: ${details.responseId}`
    : '{...}'

  return (
    <div>
      <button
        onClick={() => setOpen((v) => !v)}
        className="flex items-center gap-1 text-slate-500 hover:text-slate-800 transition-colors"
      >
        {open ? <ChevronDown className="h-3 w-3" /> : <ChevronRight className="h-3 w-3" />}
        <span className="font-mono text-[10px] max-w-xs truncate">{summary}</span>
      </button>
      {open && (
        <pre className="mt-1 text-[10px] bg-slate-900 text-green-400 rounded p-2 max-h-40 overflow-auto whitespace-pre-wrap break-all">
          {JSON.stringify(details, null, 2)}
        </pre>
      )}
    </div>
  )
}

export function AuditLogView() {
  const [maTK, setMaTK] = useState('')
  const [action, setAction] = useState('all')
  const [tuNgay, setTuNgay] = useState('')
  const [denNgay, setDenNgay] = useState('')
  const [applied, setApplied] = useState<{ maTK?: string; action?: string; tuNgay?: string; denNgay?: string }>({})
  const [page, setPage] = useState(1)
  const LIMIT = 30

  const { data, isLoading, refetch, isFetching } = useQuery({
    queryKey: ['admin-logs', applied, page],
    queryFn: () =>
      adminApi.listLogs({
        maTK: applied.maTK || undefined,
        action: applied.action || undefined,
        tuNgay: applied.tuNgay || undefined,
        denNgay: applied.denNgay || undefined,
        page,
      }),
  })

  const applyFilter = () => {
    setPage(1)
    setApplied({
      maTK: maTK || undefined,
      action: action !== 'all' ? action : undefined,
      tuNgay: tuNgay || undefined,
      denNgay: denNgay || undefined,
    })
  }

  const totalPages = data ? Math.ceil(data.total / LIMIT) : 1

  return (
    <div className="h-full flex flex-col">
      {/* Filter bar */}
      <div className="bg-white border-b px-3 py-2 flex items-center gap-2 flex-wrap">
        <Input
          placeholder="Mã tài khoản..."
          value={maTK}
          onChange={(e) => setMaTK(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && applyFilter()}
          className="h-7 text-xs w-36"
        />
        <Select value={action} onValueChange={setAction}>
          <SelectTrigger className="h-7 text-xs w-32">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all" className="text-xs">Tất cả hành động</SelectItem>
            <SelectItem value="CREATE" className="text-xs">CREATE</SelectItem>
            <SelectItem value="UPDATE" className="text-xs">UPDATE</SelectItem>
            <SelectItem value="DELETE" className="text-xs">DELETE</SelectItem>
            <SelectItem value="LOGIN" className="text-xs">LOGIN</SelectItem>
          </SelectContent>
        </Select>
        <div className="flex items-center gap-1 text-xs text-slate-500">
          <span>Từ</span>
          <input
            type="date"
            value={tuNgay}
            onChange={(e) => setTuNgay(e.target.value)}
            className="h-7 text-xs border border-slate-200 rounded px-2 focus:outline-none focus:ring-1 focus:ring-slate-400"
          />
          <span>đến</span>
          <input
            type="date"
            value={denNgay}
            onChange={(e) => setDenNgay(e.target.value)}
            className="h-7 text-xs border border-slate-200 rounded px-2 focus:outline-none focus:ring-1 focus:ring-slate-400"
          />
        </div>
        <Button size="sm" onClick={applyFilter} className="h-7 text-xs px-3">Lọc</Button>
        <Button
          size="sm" variant="ghost"
          onClick={() => { setMaTK(''); setAction('all'); setTuNgay(''); setDenNgay(''); setApplied({}); setPage(1) }}
          className="h-7 text-xs px-2"
        >
          Xóa lọc
        </Button>
        <Button
          size="sm" variant="ghost"
          onClick={() => refetch()}
          className="h-7 px-2 ml-auto"
          disabled={isFetching}
        >
          <RefreshCw className={cn('h-3 w-3', isFetching && 'animate-spin')} />
        </Button>
        <span className="text-[10px] text-slate-400">{data?.total ?? 0} bản ghi</span>
      </div>

      {/* Table */}
      <div className="flex-1 overflow-auto">
        {isLoading ? (
          <div className="flex items-center justify-center h-32 text-slate-400">
            <Loader2 className="h-5 w-5 animate-spin mr-2" />
            <span className="text-sm">Đang tải...</span>
          </div>
        ) : !data?.items.length ? (
          <div className="flex items-center justify-center h-32 text-slate-400 text-sm">Không có bản ghi nào</div>
        ) : (
          <table className="w-full text-xs">
            <thead className="sticky top-0 bg-slate-100 border-b z-10">
              <tr>
                <th className="text-left px-4 py-2.5 font-semibold text-slate-600 w-36">Thời gian</th>
                <th className="text-center px-3 py-2.5 font-semibold text-slate-600 w-20">Hành động</th>
                <th className="text-left px-3 py-2.5 font-semibold text-slate-600 w-24">Đối tượng</th>
                <th className="text-left px-3 py-2.5 font-semibold text-slate-600 w-36">Người thực hiện</th>
                <th className="text-left px-3 py-2.5 font-semibold text-slate-600">Chi tiết</th>
                <th className="text-left px-3 py-2.5 font-semibold text-slate-600 w-28">IP</th>
              </tr>
            </thead>
            <tbody>
              {data.items.map((log: SystemLogItem) => (
                <tr key={log.id} className="border-b hover:bg-slate-50">
                  <td className="px-4 py-2.5 text-slate-500 font-mono text-[10px]">
                    {format(new Date(log.timestamp), 'dd/MM/yyyy HH:mm:ss')}
                  </td>
                  <td className="px-3 py-2.5 text-center">
                    <Badge variant="outline" className={cn('text-[10px]', ACTION_COLORS[log.action] ?? '')}>
                      {log.action}
                    </Badge>
                  </td>
                  <td className="px-3 py-2.5 font-mono text-slate-600">{log.entity}</td>
                  <td className="px-3 py-2.5">
                    {log.taiKhoan ? (
                      <div>
                        <span className="font-medium text-slate-700">
                          {log.taiKhoan.nhanVien?.hoTen ?? log.taiKhoan.tenDangNhap}
                        </span>
                        <span className="text-slate-400 ml-1">@{log.taiKhoan.tenDangNhap}</span>
                      </div>
                    ) : (
                      <span className="text-slate-300">—</span>
                    )}
                  </td>
                  <td className="px-3 py-2.5">
                    <DetailCell details={log.details} />
                  </td>
                  <td className="px-3 py-2.5 font-mono text-slate-400 text-[10px]">
                    {log.ipAddress ?? '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Pagination */}
      {data && data.total > LIMIT && (
        <div className="border-t bg-white px-4 py-2 flex items-center justify-between">
          <span className="text-xs text-slate-500">Trang {page}/{totalPages} · {data.total} bản ghi</span>
          <div className="flex gap-1">
            <Button size="sm" variant="outline" className="h-6 px-2 text-xs"
              disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>← Trước</Button>
            <Button size="sm" variant="outline" className="h-6 px-2 text-xs"
              disabled={page >= totalPages} onClick={() => setPage((p) => p + 1)}>Tiếp →</Button>
          </div>
        </div>
      )}
    </div>
  )
}
