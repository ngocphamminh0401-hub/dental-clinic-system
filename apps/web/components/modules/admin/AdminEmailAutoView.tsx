'use client'

import { useState } from 'react'
import { Mail, Send, X, RefreshCw, Save, CheckSquare } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'

type EmailConfig = {
  nguoiGui: string
  matKhau: string
  nguoiNhan: string
  truocDo: number
  gioGui: number
  phutGui: number
  kichHoat: boolean
  baoGomDanhSachBN: boolean
  baoGomThuChi: boolean
  baoGomThuTien: boolean
  baoGomLichHen: boolean
}

const DEFAULT_CONFIG: EmailConfig = {
  nguoiGui: '',
  matKhau: '',
  nguoiNhan: '',
  truocDo: 0,
  gioGui: 8,
  phutGui: 0,
  kichHoat: false,
  baoGomDanhSachBN: true,
  baoGomThuChi: true,
  baoGomThuTien: false,
  baoGomLichHen: true,
}

export function AdminEmailAutoView() {
  const [config, setConfig] = useState<EmailConfig>(DEFAULT_CONFIG)
  const [saved, setSaved] = useState(false)

  const update = <K extends keyof EmailConfig>(key: K, value: EmailConfig[K]) => {
    setSaved(false)
    setConfig(prev => ({ ...prev, [key]: value }))
  }

  const handleSave = () => {
    setSaved(true)
  }

  const handleSendNow = () => {
    alert('Email đã được gửi thử!')
  }

  return (
    <div className="h-full flex flex-col items-center justify-start bg-slate-100 p-6 overflow-auto">
      <div className="w-full max-w-xl bg-white rounded shadow-md flex flex-col">
        {/* Header */}
        <div className="bg-teal-600 px-4 py-2.5 rounded-t flex items-center gap-2">
          <Mail className="h-4 w-4 text-white" />
          <span className="text-white text-sm font-bold uppercase tracking-wide">
            Cấu hình gửi Email tự động
          </span>
        </div>

        <div className="p-5 flex flex-col gap-4">
          {/* Sender */}
          <div className="flex flex-col gap-1">
            <label className="text-xs font-semibold text-slate-600 uppercase tracking-wide">
              Người gửi
            </label>
            <Input
              type="email"
              value={config.nguoiGui}
              onChange={e => update('nguoiGui', e.target.value)}
              placeholder="email@gmail.com"
              className="h-8 text-sm"
            />
          </div>

          {/* Password + Login */}
          <div className="flex flex-col gap-1">
            <label className="text-xs font-semibold text-slate-600 uppercase tracking-wide">
              Mật khẩu
            </label>
            <div className="flex gap-2">
              <Input
                type="password"
                value={config.matKhau}
                onChange={e => update('matKhau', e.target.value)}
                placeholder="Mật khẩu ứng dụng Gmail"
                className="h-8 text-sm flex-1"
              />
              <Button
                size="sm"
                className="h-8 px-3 bg-teal-600 hover:bg-teal-700 text-xs gap-1 shrink-0"
              >
                <CheckSquare className="h-3.5 w-3.5" /> Đăng nhập
              </Button>
            </div>
            <p className="text-[10px] text-slate-400">
              Sử dụng mật khẩu ứng dụng (App Password) của tài khoản Google
            </p>
          </div>

          {/* Separator */}
          <div className="h-px bg-slate-100" />

          {/* Recipients */}
          <div className="flex flex-col gap-1">
            <label className="text-xs font-semibold text-slate-600 uppercase tracking-wide">
              Người nhận
            </label>
            <textarea
              value={config.nguoiNhan}
              onChange={e => update('nguoiNhan', e.target.value)}
              placeholder="Nhập email người nhận, mỗi email một dòng"
              rows={3}
              className="text-sm border border-slate-200 rounded px-3 py-2 resize-none focus:outline-none focus:ring-1 focus:ring-teal-500 focus:border-teal-500"
            />
          </div>

          {/* Separator */}
          <div className="h-px bg-slate-100" />

          {/* Schedule */}
          <div className="flex flex-col gap-2">
            <label className="text-xs font-semibold text-slate-600 uppercase tracking-wide">
              Lịch gửi báo cáo
            </label>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-xs text-slate-600">Trước đó</span>
              <Input
                type="number"
                min={0}
                max={30}
                value={config.truocDo}
                onChange={e => update('truocDo', Number(e.target.value))}
                className="h-7 text-xs w-14 text-center"
              />
              <span className="text-xs text-slate-600">ngày &nbsp;|&nbsp; Vào lúc</span>
              <Input
                type="number"
                min={0}
                max={23}
                value={config.gioGui}
                onChange={e => update('gioGui', Number(e.target.value))}
                className="h-7 text-xs w-14 text-center"
              />
              <span className="text-xs text-slate-600">giờ</span>
              <Input
                type="number"
                min={0}
                max={59}
                value={config.phutGui}
                onChange={e => update('phutGui', Number(e.target.value))}
                className="h-7 text-xs w-14 text-center"
              />
              <span className="text-xs text-slate-600">phút</span>
            </div>
          </div>

          {/* Activate */}
          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="kichHoat"
              checked={config.kichHoat}
              onChange={e => update('kichHoat', e.target.checked)}
              className="accent-teal-600 h-3.5 w-3.5"
            />
            <label htmlFor="kichHoat" className="text-xs font-semibold text-slate-700 cursor-pointer">
              Kích hoạt gửi email tự động
            </label>
          </div>

          {/* Separator */}
          <div className="h-px bg-slate-100" />

          {/* Report types */}
          <div className="flex flex-col gap-2">
            <label className="text-xs font-semibold text-slate-600 uppercase tracking-wide">
              Nội dung báo cáo đính kèm
            </label>
            <div className="grid grid-cols-2 gap-2">
              {[
                { key: 'baoGomDanhSachBN' as const,  label: 'Danh sách BN khám bệnh' },
                { key: 'baoGomThuChi'    as const,   label: 'Báo cáo tổng hợp thu chi' },
                { key: 'baoGomThuTien'  as const,   label: 'Danh sách thu tiền khám bệnh' },
                { key: 'baoGomLichHen'  as const,   label: 'Báo cáo lịch hẹn BN' },
              ].map(({ key, label }) => (
                <label key={key} className="flex items-center gap-2 cursor-pointer group">
                  <input
                    type="checkbox"
                    checked={config[key]}
                    onChange={e => update(key, e.target.checked)}
                    className="accent-teal-600 h-3.5 w-3.5 shrink-0"
                  />
                  <span className="text-xs text-slate-700 group-hover:text-slate-900">{label}</span>
                </label>
              ))}
            </div>
          </div>
        </div>

        {/* Footer buttons */}
        <div className="border-t px-4 py-3 flex items-center gap-2 bg-slate-50 rounded-b">
          <Button
            size="sm"
            className="h-8 bg-teal-600 hover:bg-teal-700 text-xs gap-1"
            onClick={handleSave}
          >
            <Save className="h-3.5 w-3.5" />
            {saved ? 'Đã lưu' : 'Cập nhật'}
          </Button>
          <Button
            size="sm"
            variant="outline"
            className="h-8 text-xs gap-1"
            onClick={handleSendNow}
          >
            <Send className="h-3.5 w-3.5" /> Gửi Email
          </Button>
          <div className="flex-1" />
          <Button size="sm" variant="ghost" className="h-8 text-xs gap-1 text-slate-500">
            <X className="h-3.5 w-3.5" /> Đóng lại
          </Button>
        </div>
      </div>
    </div>
  )
}
