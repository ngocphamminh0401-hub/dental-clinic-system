'use client'

import { Bell, ChevronDown, HelpCircle, LogOut } from 'lucide-react'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { useAuthStore } from '@/store/auth.store'

const VAI_TRO_LABEL: Record<string, string> = {
  admin:   'Quản trị viên',
  bacsi:   'Bác sĩ',
  letan:   'Lễ tân',
  ketoan:  'Kế toán',
  kithuat: 'Kỹ thuật viên',
}

export function AppHeader() {
  const user = useAuthStore((s) => s.user)
  const logout = useAuthStore((s) => s.logout)

  const initials = user?.hoTen
    ? user.hoTen.split(' ').slice(-2).map((w) => w[0]).join('').toUpperCase()
    : 'NK'

  return (
    <header className="h-10 bg-slate-900 border-b border-slate-700/80 flex items-center px-3 gap-3 shrink-0 z-50">

      {/* ── Logo + App name ──────────────────────────────────────────────── */}
      <div className="flex items-center gap-2 min-w-0">
        <div className="h-6 w-6 rounded bg-blue-500 flex items-center justify-center shrink-0 shadow">
          <span className="text-white text-[11px] font-extrabold leading-none">NK</span>
        </div>
        <span className="text-white font-semibold text-[13px] whitespace-nowrap">
          Nha Khoa Pro
        </span>
        <span className="text-slate-600 text-xs hidden lg:block">│</span>
        <span className="text-slate-400 text-[11px] hidden lg:block truncate max-w-[260px]">
          Phòng khám Nha khoa Ánh Sáng
        </span>
      </div>

      <div className="flex-1" />

      {/* ── Right actions ────────────────────────────────────────────────── */}
      <div className="flex items-center gap-0.5">

        {/* Help */}
        <Button
          variant="ghost"
          size="icon"
          className="h-7 w-7 text-slate-500 hover:text-slate-200 hover:bg-slate-700"
        >
          <HelpCircle className="h-3.5 w-3.5" />
        </Button>

        {/* Notifications */}
        <Button
          variant="ghost"
          size="icon"
          className="h-7 w-7 text-slate-500 hover:text-slate-200 hover:bg-slate-700 relative"
        >
          <Bell className="h-3.5 w-3.5" />
          <Badge className="absolute -top-0.5 -right-0.5 h-[14px] min-w-[14px] px-0.5 text-[9px] bg-red-500 border-0 flex items-center justify-center">
            3
          </Badge>
        </Button>

        {/* User menu */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              className="h-7 px-2 ml-1 gap-1.5 text-slate-300 hover:text-white hover:bg-slate-700"
            >
              <Avatar className="h-5 w-5">
                <AvatarFallback className="text-[9px] font-bold bg-blue-600 text-white">{initials}</AvatarFallback>
              </Avatar>
              <span className="text-[12px] hidden sm:block">{user?.hoTen ?? 'Người dùng'}</span>
              <ChevronDown className="h-3 w-3 text-slate-500" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-52 text-sm">
            <DropdownMenuLabel>
              <p className="font-semibold text-xs">{user?.hoTen ?? '—'}</p>
              <p className="font-normal text-[11px] text-muted-foreground">{user?.tenDangNhap}</p>
              <Badge variant="outline" className="mt-1 text-[10px] h-4 px-1">
                {VAI_TRO_LABEL[user?.vaiTro ?? ''] ?? user?.vaiTro}
              </Badge>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem className="text-xs">Hồ sơ cá nhân</DropdownMenuItem>
            <DropdownMenuItem className="text-xs">Đổi mật khẩu</DropdownMenuItem>
            <DropdownMenuItem className="text-xs">Cài đặt giao diện</DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              className="text-xs text-red-600 focus:text-red-600 focus:bg-red-50 gap-2"
              onClick={logout}
            >
              <LogOut className="h-3.5 w-3.5" />
              Đăng xuất
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  )
}
