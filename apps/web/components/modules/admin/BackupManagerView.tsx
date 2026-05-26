'use client'

import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Loader2, Database, Download, AlertTriangle, Check, RefreshCw, HardDrive } from 'lucide-react'
import { format } from 'date-fns'
import { adminApi } from '@/lib/api'
import type { BackupRecord } from '@/types/admin'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { cn } from '@/lib/utils'

function fmtBytes(bytes: number) {
  if (bytes === 0) return '0 B'
  const k = 1024
  const sizes = ['B', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return `${(bytes / Math.pow(k, i)).toFixed(1)} ${sizes[i]}`
}

export function BackupManagerView() {
  const qc = useQueryClient()
  const [restoreTarget, setRestoreTarget] = useState<BackupRecord | null>(null)
  const [confirmStep, setConfirmStep] = useState<1 | 2>(1)
  const [confirmText, setConfirmText] = useState('')
  const [restoreResult, setRestoreResult] = useState<{ ok: boolean; message: string } | null>(null)

  const restoreMutation = useMutation({
    mutationFn: (id: string) => adminApi.restoreBackup(id),
    onSuccess: (result) => {
      setRestoreResult(result)
      if (result.ok) {
        closeRestore()
        qc.invalidateQueries({ queryKey: ['admin-backup-history'] })
      }
    },
  })

  const { data: history, isLoading, refetch, isFetching } = useQuery({
    queryKey: ['admin-backup-history'],
    queryFn: () => adminApi.getBackupHistory(),
    refetchInterval: 60_000,
  })

  const backupMutation = useMutation({
    mutationFn: () => adminApi.triggerBackup(),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['admin-backup-history'] }),
  })

  const openRestore = (record: BackupRecord) => {
    setRestoreTarget(record)
    setConfirmStep(1)
    setConfirmText('')
  }

  const closeRestore = () => {
    setRestoreTarget(null)
    setConfirmStep(1)
    setConfirmText('')
    setRestoreResult(null)
  }

  const lastSuccess = history?.find((r) => r.status === 'success')

  return (
    <div className="h-full flex flex-col overflow-auto bg-slate-50">
      <div className="p-4 space-y-4">
        {/* Status card */}
        <div className="bg-white rounded-lg border shadow-sm p-4">
          <div className="flex items-start justify-between">
            <div>
              <h3 className="text-sm font-semibold text-slate-800 flex items-center gap-2">
                <Database className="h-4 w-4 text-blue-500" />
                Trạng thái sao lưu
              </h3>
              <p className="text-xs text-slate-500 mt-1">
                {lastSuccess
                  ? `Sao lưu thành công lần cuối: ${format(new Date(lastSuccess.timestamp), 'HH:mm dd/MM/yyyy')} — ${fmtBytes(lastSuccess.size)}`
                  : 'Chưa có bản sao lưu nào thành công'}
              </p>
              <p className="text-[10px] text-slate-400 mt-0.5">
                Cron job tự động chạy mỗi ngày lúc 02:00 · Lưu tại <code className="bg-slate-100 px-1 rounded">./backups/</code>
              </p>
            </div>
            <Button
              size="sm"
              onClick={() => backupMutation.mutate()}
              disabled={backupMutation.isPending}
              className="text-xs gap-1.5 shrink-0"
            >
              {backupMutation.isPending
                ? <Loader2 className="h-3.5 w-3.5 animate-spin" />
                : <Download className="h-3.5 w-3.5" />}
              Sao lưu ngay
            </Button>
          </div>

          {backupMutation.isSuccess && (
            <div className={cn(
              'mt-3 p-2.5 rounded text-xs flex items-center gap-2',
              backupMutation.data.status === 'success'
                ? 'bg-green-50 text-green-700 border border-green-200'
                : 'bg-red-50 text-red-700 border border-red-200',
            )}>
              {backupMutation.data.status === 'success'
                ? <Check className="h-3.5 w-3.5 shrink-0" />
                : <AlertTriangle className="h-3.5 w-3.5 shrink-0" />}
              {backupMutation.data.status === 'success'
                ? `Đã sao lưu thành công: ${backupMutation.data.filename} (${fmtBytes(backupMutation.data.size)})`
                : `Sao lưu thất bại: ${backupMutation.data.error}`}
            </div>
          )}
        </div>

        {/* Backup history */}
        <div className="bg-white rounded-lg border shadow-sm">
          <div className="px-4 py-3 border-b flex items-center justify-between">
            <h3 className="text-sm font-semibold text-slate-800 flex items-center gap-2">
              <HardDrive className="h-4 w-4 text-slate-400" />
              Lịch sử sao lưu
            </h3>
            <Button size="sm" variant="ghost" onClick={() => refetch()} className="h-6 px-2" disabled={isFetching}>
              <RefreshCw className={cn('h-3 w-3', isFetching && 'animate-spin')} />
            </Button>
          </div>

          {isLoading ? (
            <div className="flex items-center justify-center h-24 text-slate-400">
              <Loader2 className="h-4 w-4 animate-spin" />
            </div>
          ) : !history?.length ? (
            <div className="flex items-center justify-center h-24 text-slate-400 text-sm">
              Chưa có lịch sử sao lưu
            </div>
          ) : (
            <table className="w-full text-xs">
              <thead className="bg-slate-50 border-b">
                <tr>
                  <th className="text-left px-4 py-2.5 font-semibold text-slate-600">Tên file</th>
                  <th className="text-center px-3 py-2.5 font-semibold text-slate-600 w-24">Loại</th>
                  <th className="text-center px-3 py-2.5 font-semibold text-slate-600 w-28">Trạng thái</th>
                  <th className="text-right px-3 py-2.5 font-semibold text-slate-600 w-20">Kích thước</th>
                  <th className="text-center px-3 py-2.5 font-semibold text-slate-600 w-36">Thời gian</th>
                  <th className="text-center px-3 py-2.5 font-semibold text-slate-600 w-24">Thao tác</th>
                </tr>
              </thead>
              <tbody>
                {history.map((record) => (
                  <tr key={record.id} className="border-b hover:bg-slate-50">
                    <td className="px-4 py-2.5 font-mono text-slate-600 text-[10px]">{record.filename}</td>
                    <td className="px-3 py-2.5 text-center">
                      <Badge variant="outline" className={cn(
                        'text-[10px]',
                        record.type === 'auto' ? 'text-blue-600 border-blue-200' : 'text-slate-600',
                      )}>
                        {record.type === 'auto' ? 'Tự động' : 'Thủ công'}
                      </Badge>
                    </td>
                    <td className="px-3 py-2.5 text-center">
                      <Badge variant="outline" className={cn(
                        'text-[10px]',
                        record.status === 'success'
                          ? 'text-green-600 border-green-200 bg-green-50'
                          : 'text-red-600 border-red-200 bg-red-50',
                      )}>
                        {record.status === 'success' ? 'Thành công' : 'Thất bại'}
                      </Badge>
                    </td>
                    <td className="px-3 py-2.5 text-right text-slate-500">
                      {record.size ? fmtBytes(record.size) : '—'}
                    </td>
                    <td className="px-3 py-2.5 text-center text-slate-500 font-mono text-[10px]">
                      {format(new Date(record.timestamp), 'dd/MM/yyyy HH:mm')}
                    </td>
                    <td className="px-3 py-2.5 text-center">
                      {record.status === 'success' && (
                        <button
                          onClick={() => openRestore(record)}
                          className="text-[10px] text-red-500 hover:text-red-700 font-medium border border-red-200 px-2 py-0.5 rounded hover:bg-red-50 transition-colors"
                        >
                          Phục hồi
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* Restore confirmation — 2-layer dialog */}
      <Dialog open={!!restoreTarget} onOpenChange={(open) => !open && closeRestore()}>
        <DialogContent className="sm:max-w-md">
          {confirmStep === 1 ? (
            <>
              <DialogHeader>
                <DialogTitle className="text-sm flex items-center gap-2 text-amber-700">
                  <AlertTriangle className="h-4 w-4" />
                  Cảnh báo — Phục hồi cơ sở dữ liệu
                </DialogTitle>
              </DialogHeader>
              <div className="space-y-3 py-2 text-xs text-slate-600">
                <div className="bg-amber-50 border border-amber-200 rounded p-3">
                  <p className="font-semibold text-amber-800 mb-1">Hành động này sẽ:</p>
                  <ul className="list-disc list-inside space-y-1 text-amber-700">
                    <li>Xóa toàn bộ dữ liệu hiện tại trong hệ thống</li>
                    <li>Thay thế bằng dữ liệu từ bản sao lưu đã chọn</li>
                    <li>Không thể hoàn tác sau khi thực hiện</li>
                  </ul>
                </div>
                <p>File sao lưu: <span className="font-mono bg-slate-100 px-1 rounded">{restoreTarget?.filename}</span></p>
                <p>Thời điểm: <span className="font-medium">{restoreTarget ? format(new Date(restoreTarget.timestamp), 'HH:mm dd/MM/yyyy') : ''}</span></p>
              </div>
              <DialogFooter>
                <Button variant="outline" size="sm" onClick={closeRestore} className="text-xs">Hủy</Button>
                <Button
                  size="sm"
                  variant="destructive"
                  className="text-xs"
                  onClick={() => setConfirmStep(2)}
                >
                  Tôi hiểu rủi ro, tiếp tục
                </Button>
              </DialogFooter>
            </>
          ) : (
            <>
              <DialogHeader>
                <DialogTitle className="text-sm flex items-center gap-2 text-red-700">
                  <AlertTriangle className="h-4 w-4" />
                  Xác nhận lần cuối
                </DialogTitle>
              </DialogHeader>
              <div className="space-y-3 py-2 text-xs text-slate-600">
                <p>Gõ <strong className="text-red-600 font-mono">ĐỒNG Ý PHỤC HỒI</strong> để xác nhận:</p>
                <Input
                  value={confirmText}
                  onChange={(e) => setConfirmText(e.target.value)}
                  placeholder="Gõ xác nhận ở đây..."
                  className="h-8 text-xs font-mono"
                  autoFocus
                />
                {restoreResult && !restoreResult.ok && (
                  <div className="bg-red-50 border border-red-200 rounded p-2 text-red-700">
                    <AlertTriangle className="h-3.5 w-3.5 inline mr-1" />
                    {restoreResult.message}
                  </div>
                )}
                {restoreMutation.isPending && (
                  <div className="flex items-center gap-2 text-slate-500">
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    Đang phục hồi, vui lòng chờ...
                  </div>
                )}
              </div>
              <DialogFooter>
                <Button variant="outline" size="sm" onClick={closeRestore} className="text-xs">Hủy</Button>
                <Button
                  size="sm"
                  variant="destructive"
                  className="text-xs"
                  disabled={confirmText !== 'ĐỒNG Ý PHỤC HỒI' || restoreMutation.isPending}
                  onClick={() => restoreTarget && restoreMutation.mutate(restoreTarget.id)}
                >
                  Xác nhận phục hồi
                </Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
