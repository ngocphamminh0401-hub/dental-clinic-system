'use client'

import { useEffect, useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useForm, useFieldArray, Controller } from 'react-hook-form'
import { Loader2, Users, Check, X, ShieldCheck, UserPlus } from 'lucide-react'
import { format } from 'date-fns'
import { adminApi } from '@/lib/api'
import type { AccountItem, CreateAccountPayload, PermissionRow, VaiTro } from '@/types/admin'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Badge } from '@/components/ui/badge'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { cn } from '@/lib/utils'

const CHUC_NANGS = [
  { key: 'BenhNhan', label: 'Bệnh nhân' },
  { key: 'LichHen', label: 'Lịch hẹn' },
  { key: 'PhieuKham', label: 'Phiếu khám' },
  { key: 'HoaDon', label: 'Hóa đơn' },
  { key: 'CongNo', label: 'Công nợ' },
  { key: 'DoanhThu', label: 'Doanh thu' },
  { key: 'Kho', label: 'Kho vật tư' },
  { key: 'DanhMuc', label: 'Danh mục' },
  { key: 'NhanVien', label: 'Nhân viên' },
  { key: 'BaoCao', label: 'Báo cáo' },
]

const VAI_TRO_BADGE: Record<string, string> = {
  admin: 'bg-red-100 text-red-700 border-red-200',
  bacsi: 'bg-blue-100 text-blue-700 border-blue-200',
  letan: 'bg-green-100 text-green-700 border-green-200',
  ketoan: 'bg-amber-100 text-amber-700 border-amber-200',
  kithuat: 'bg-purple-100 text-purple-700 border-purple-200',
}

const VAI_TRO_LABEL: Record<string, string> = {
  admin: 'Quản trị', bacsi: 'Bác sĩ', letan: 'Lễ tân', ketoan: 'Kế toán', kithuat: 'Kỹ thuật',
}

type PermForm = { permissions: PermissionRow[] }

const EMPTY_ACCOUNT: CreateAccountPayload = {
  tenDangNhap: '', matKhau: '', vaiTro: 'letan', hoTen: '', chucVu: '', soDienThoai: '', email: '',
}

function CreateAccountDialog({
  open, onClose, onSuccess,
}: { open: boolean; onClose: () => void; onSuccess: () => void }) {
  const [form, setForm] = useState<CreateAccountPayload>({ ...EMPTY_ACCOUNT })
  const [error, setError] = useState('')

  const mutation = useMutation({
    mutationFn: () => adminApi.createAccount(form),
    onSuccess: () => { onSuccess(); onClose(); setForm({ ...EMPTY_ACCOUNT }); setError('') },
    onError: (e) => setError((e as Error).message),
  })

  const f = <K extends keyof CreateAccountPayload>(k: K) => (
    (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
      setForm((prev) => ({ ...prev, [k]: e.target.value }))
  )

  const valid = form.tenDangNhap && form.matKhau.length >= 6 && form.hoTen && form.chucVu

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-sm flex items-center gap-2">
            <UserPlus className="h-4 w-4 text-blue-500" /> Tạo tài khoản mới
          </DialogTitle>
        </DialogHeader>
        <div className="space-y-3 py-1">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label className="text-xs">Tên đăng nhập *</Label>
              <Input value={form.tenDangNhap} onChange={f('tenDangNhap')} className="h-8 text-xs mt-1" placeholder="vd: bacsi01" />
            </div>
            <div>
              <Label className="text-xs">Mật khẩu * (≥6 ký tự)</Label>
              <Input type="password" value={form.matKhau} onChange={f('matKhau')} className="h-8 text-xs mt-1" placeholder="••••••" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label className="text-xs">Họ tên *</Label>
              <Input value={form.hoTen} onChange={f('hoTen')} className="h-8 text-xs mt-1" placeholder="Nguyễn Văn A" />
            </div>
            <div>
              <Label className="text-xs">Chức vụ *</Label>
              <Input value={form.chucVu} onChange={f('chucVu')} className="h-8 text-xs mt-1" placeholder="Bác sĩ" />
            </div>
          </div>
          <div>
            <Label className="text-xs">Vai trò</Label>
            <select
              value={form.vaiTro}
              onChange={f('vaiTro')}
              className="w-full h-8 text-xs border border-slate-200 rounded px-2 mt-1 focus:outline-none focus:ring-1 focus:ring-blue-400"
            >
              {(['admin', 'bacsi', 'letan', 'ketoan', 'kithuat'] as VaiTro[]).map((v) => (
                <option key={v} value={v}>
                  {({ admin: 'Quản trị', bacsi: 'Bác sĩ', letan: 'Lễ tân', ketoan: 'Kế toán', kithuat: 'Kỹ thuật' })[v]}
                </option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label className="text-xs">Điện thoại</Label>
              <Input value={form.soDienThoai} onChange={f('soDienThoai')} className="h-8 text-xs mt-1" placeholder="090..." />
            </div>
            <div>
              <Label className="text-xs">Email</Label>
              <Input type="email" value={form.email} onChange={f('email')} className="h-8 text-xs mt-1" placeholder="abc@gmail.com" />
            </div>
          </div>
          {error && <p className="text-xs text-red-500">{error}</p>}
        </div>
        <DialogFooter>
          <Button variant="outline" size="sm" className="text-xs" onClick={onClose}>Hủy</Button>
          <Button
            size="sm" className="text-xs"
            disabled={!valid || mutation.isPending}
            onClick={() => mutation.mutate()}
          >
            {mutation.isPending && <Loader2 className="h-3 w-3 mr-1 animate-spin" />}
            Tạo tài khoản
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

export function PermissionMatrix() {
  const qc = useQueryClient()
  const [showCreate, setShowCreate] = useState(false)

  const { data: accounts, isLoading: accLoading } = useQuery({
    queryKey: ['admin-accounts'],
    queryFn: () => adminApi.listAccounts(),
  })

  // Selected account stored in a simple URL-free state via query key trick
  const { data: selectedMaTK, isFetching: selFetching } = useQuery<string | null>({
    queryKey: ['admin-selected-account'],
    queryFn: () => null,
    staleTime: Infinity,
    initialData: null,
  })

  const setSelected = (maTK: string | null) => {
    qc.setQueryData<string | null>(['admin-selected-account'], maTK)
  }

  const selected = accounts?.find((a) => a.maTK === selectedMaTK) ?? null

  const { data: perms, isLoading: permLoading } = useQuery({
    queryKey: ['admin-permissions', selectedMaTK],
    queryFn: () => adminApi.getPermissions(selectedMaTK!),
    enabled: !!selectedMaTK,
  })

  const { control, handleSubmit, reset, formState: { isDirty } } = useForm<PermForm>({
    defaultValues: { permissions: [] },
  })

  const { fields } = useFieldArray({ control, name: 'permissions' })

  useEffect(() => {
    if (perms) reset({ permissions: perms })
  }, [perms, reset])

  const saveMutation = useMutation({
    mutationFn: (data: PermForm) => adminApi.updatePermissions(selectedMaTK!, data.permissions),
    onSuccess: (data) => {
      qc.setQueryData(['admin-permissions', selectedMaTK], data)
      reset({ permissions: data })
    },
  })

  const toggleStatus = useMutation({
    mutationFn: (acc: AccountItem) =>
      adminApi.updateAccount(acc.maTK, { trangThai: !acc.trangThai }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['admin-accounts'] }),
  })

  const setAllInColumn = (
    col: keyof Omit<PermissionRow, 'tenChucNang'>,
    value: boolean,
  ) => {
    const current = fields.map((f, i) => ({
      ...f,
      [col]: value,
      // preserve other fields
      quyenXem: col === 'quyenXem' ? value : (control._formValues.permissions[i]?.quyenXem ?? f.quyenXem),
      quyenThem: col === 'quyenThem' ? value : (control._formValues.permissions[i]?.quyenThem ?? f.quyenThem),
      quyenSua: col === 'quyenSua' ? value : (control._formValues.permissions[i]?.quyenSua ?? f.quyenSua),
      quyenXoa: col === 'quyenXoa' ? value : (control._formValues.permissions[i]?.quyenXoa ?? f.quyenXoa),
    }))
    reset({ permissions: current })
  }

  return (
    <div className="h-full flex">
      {/* Left: Account list */}
      <div className="w-60 border-r bg-white flex flex-col shrink-0">
        <div className="px-3 py-2 border-b flex items-center justify-between">
          <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wide">Tài khoản</span>
          <div className="flex items-center gap-2">
            <span className="text-[10px] text-slate-400">{accounts?.length ?? 0}</span>
            <button
              onClick={() => setShowCreate(true)}
              className="h-5 w-5 rounded flex items-center justify-center hover:bg-slate-100 text-slate-500 hover:text-blue-600 transition-colors"
              title="Tạo tài khoản mới"
            >
              <UserPlus className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
        <div className="flex-1 overflow-auto">
          {accLoading ? (
            <div className="flex items-center justify-center h-20 text-slate-400">
              <Loader2 className="h-4 w-4 animate-spin" />
            </div>
          ) : (
            accounts?.map((acc) => (
              <button
                key={acc.maTK}
                onClick={() => setSelected(acc.maTK)}
                className={cn(
                  'w-full text-left px-3 py-2.5 border-b text-xs transition-colors',
                  selected?.maTK === acc.maTK
                    ? 'bg-slate-100 border-l-2 border-l-slate-700'
                    : 'hover:bg-slate-50 border-l-2 border-l-transparent',
                )}
              >
                <div className="flex items-center gap-1 mb-0.5">
                  <span className="font-medium text-slate-800 truncate flex-1">
                    {acc.nhanVien?.hoTen ?? acc.tenDangNhap}
                  </span>
                  {!acc.trangThai && (
                    <span className="text-[9px] text-red-400 shrink-0">Tắt</span>
                  )}
                </div>
                <div className="flex items-center gap-1">
                  <span className={cn(
                    'text-[9px] px-1.5 py-px rounded-full border font-medium',
                    VAI_TRO_BADGE[acc.vaiTro] ?? 'bg-slate-100 text-slate-600',
                  )}>
                    {VAI_TRO_LABEL[acc.vaiTro] ?? acc.vaiTro}
                  </span>
                  <span className="text-[9px] text-slate-400">@{acc.tenDangNhap}</span>
                </div>
              </button>
            ))
          )}
        </div>
      </div>

      <CreateAccountDialog
        open={showCreate}
        onClose={() => setShowCreate(false)}
        onSuccess={() => qc.invalidateQueries({ queryKey: ['admin-accounts'] })}
      />

      {/* Right: Permission matrix */}
      <div className="flex-1 flex flex-col bg-slate-50 min-w-0">
        {!selected ? (
          <div className="flex-1 flex flex-col items-center justify-center text-slate-400 gap-2">
            <Users className="h-10 w-10 opacity-20" />
            <p className="text-sm">Chọn tài khoản để xem phân quyền</p>
          </div>
        ) : (
          <>
            {/* Account header bar */}
            <div className="bg-white border-b px-4 py-2.5 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="text-sm font-semibold text-slate-800">
                  {selected.nhanVien?.hoTen ?? selected.tenDangNhap}
                </p>
                <p className="text-xs text-slate-500">
                  @{selected.tenDangNhap}
                  {selected.nhanVien?.chucVu ? ` · ${selected.nhanVien.chucVu}` : ''}
                  {selected.ngayTao ? ` · Tạo ${format(new Date(selected.ngayTao), 'dd/MM/yyyy')}` : ''}
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <Badge variant="outline" className={cn('text-[10px]', VAI_TRO_BADGE[selected.vaiTro])}>
                  {VAI_TRO_LABEL[selected.vaiTro] ?? selected.vaiTro}
                </Badge>
                <Button
                  size="sm"
                  variant={selected.trangThai ? 'outline' : 'default'}
                  className="h-6 text-xs px-2"
                  onClick={() => toggleStatus.mutate(selected)}
                  disabled={toggleStatus.isPending}
                >
                  {selected.trangThai
                    ? <><X className="h-3 w-3 mr-1" />Vô hiệu hóa</>
                    : <><Check className="h-3 w-3 mr-1" />Kích hoạt</>}
                </Button>
              </div>
            </div>

            {/* Matrix body */}
            {permLoading || selFetching ? (
              <div className="flex-1 flex items-center justify-center text-slate-400">
                <Loader2 className="h-5 w-5 animate-spin" />
              </div>
            ) : selected.vaiTro === 'admin' ? (
              <div className="flex-1 flex flex-col items-center justify-center text-slate-400 gap-2">
                <ShieldCheck className="h-10 w-10 opacity-30" />
                <p className="text-sm">Admin có toàn quyền hệ thống — không cần cấu hình</p>
              </div>
            ) : (
              <form onSubmit={handleSubmit((d) => saveMutation.mutate(d))} className="flex-1 flex flex-col">
                <div className="flex-1 overflow-auto">
                  <table className="w-full text-xs">
                    <thead className="sticky top-0 bg-slate-100 border-b z-10">
                      <tr>
                        <th className="text-left px-4 py-2.5 font-semibold text-slate-600 w-40">Chức năng</th>
                        {(['quyenXem', 'quyenThem', 'quyenSua', 'quyenXoa'] as const).map((col, ci) => (
                          <th key={col} className="text-center px-3 py-2.5 font-semibold text-slate-600 w-24">
                            <div className="flex flex-col items-center gap-1">
                              <span>{['Xem', 'Thêm', 'Sửa', 'Xóa'][ci]}</span>
                              <div className="flex gap-1">
                                <button type="button" onClick={() => setAllInColumn(col, true)}
                                  className="text-[9px] text-blue-500 hover:underline">Tất cả</button>
                                <span className="text-slate-300">|</span>
                                <button type="button" onClick={() => setAllInColumn(col, false)}
                                  className="text-[9px] text-slate-400 hover:underline">Bỏ</button>
                              </div>
                            </div>
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {fields.map((field, idx) => (
                        <tr key={field.id} className="border-b hover:bg-white transition-colors">
                          <td className="px-4 py-2.5 font-medium text-slate-700">
                            {CHUC_NANGS[idx]?.label ?? field.tenChucNang}
                          </td>
                          {(['quyenXem', 'quyenThem', 'quyenSua', 'quyenXoa'] as const).map((col) => (
                            <td key={col} className="px-3 py-2.5 text-center">
                              <Controller
                                control={control}
                                name={`permissions.${idx}.${col}`}
                                render={({ field: f }) => (
                                  <Checkbox
                                    checked={!!f.value}
                                    onCheckedChange={(v) => f.onChange(!!v)}
                                  />
                                )}
                              />
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="border-t bg-white px-4 py-2.5 flex items-center justify-between">
                  <div className="text-xs text-slate-400">
                    {saveMutation.isSuccess && !isDirty && (
                      <span className="text-green-600 flex items-center gap-1">
                        <Check className="h-3 w-3" /> Đã lưu phân quyền
                      </span>
                    )}
                    {saveMutation.isError && (
                      <span className="text-red-500">Lỗi: {(saveMutation.error as Error).message}</span>
                    )}
                  </div>
                  <Button type="submit" size="sm" className="h-7 text-xs" disabled={saveMutation.isPending || !isDirty}>
                    {saveMutation.isPending && <Loader2 className="h-3 w-3 mr-1 animate-spin" />}
                    Lưu phân quyền
                  </Button>
                </div>
              </form>
            )}
          </>
        )}
      </div>
    </div>
  )
}
