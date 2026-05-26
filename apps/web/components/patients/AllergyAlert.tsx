'use client'

import { AlertTriangle, X, ShieldAlert } from 'lucide-react'
import { cn } from '@/lib/utils'

interface AllergyAlertProps {
  isVisible: boolean
  matched: string[]
  onDismiss: () => void
}

// ─── AllergyAlert ─────────────────────────────────────────────────────────────
// Overlay cảnh báo dị ứng – xuất hiện dưới dạng popup cố định góc phải màn hình.

export function AllergyAlert({ isVisible, matched, onDismiss }: AllergyAlertProps) {
  if (!isVisible || matched.length === 0) return null

  return (
    <div
      role="alert"
      aria-live="assertive"
      className={cn(
        'fixed bottom-6 right-6 z-50 w-96 max-w-[calc(100vw-3rem)]',
        'rounded-xl border-2 border-red-500 bg-red-50 shadow-2xl shadow-red-200',
        'animate-in slide-in-from-bottom-4 fade-in duration-300',
      )}
    >
      {/* Header */}
      <div className="flex items-start gap-3 p-4 pb-2">
        <div className="shrink-0 w-9 h-9 rounded-full bg-red-100 flex items-center justify-center">
          <ShieldAlert className="w-5 h-5 text-red-600" />
        </div>
        <div className="flex-1 min-w-0">
          <p className="font-bold text-red-800 text-sm leading-tight">
            ⚠ CẢNH BÁO DỊ ỨNG THUỐC
          </p>
          <p className="text-red-600 text-xs mt-0.5">
            Bệnh nhân có tiền sử dị ứng với thuốc đang kê!
          </p>
        </div>
        <button
          onClick={onDismiss}
          className="shrink-0 rounded-md p-1 hover:bg-red-200 text-red-500 transition-colors"
          aria-label="Đóng cảnh báo"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Danh sách thuốc gây dị ứng */}
      <div className="px-4 pb-4 pt-1">
        <p className="text-xs font-semibold text-red-700 mb-2">
          Các thuốc cần thay thế:
        </p>
        <div className="flex flex-wrap gap-1.5">
          {matched.map((thuoc) => (
            <span
              key={thuoc}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full
                         bg-red-600 text-white text-xs font-semibold"
            >
              <AlertTriangle className="w-3 h-3" />
              {thuoc}
            </span>
          ))}
        </div>
        <p className="mt-3 text-[11px] text-red-600 leading-relaxed">
          Vui lòng xem lại đơn thuốc và thay thế bằng thuốc không gây dị ứng trước
          khi xác nhận kê đơn.
        </p>
      </div>

      {/* Footer action */}
      <div className="px-4 pb-3 flex justify-end">
        <button
          onClick={onDismiss}
          className="px-3 py-1.5 rounded-md bg-red-600 hover:bg-red-700
                     text-white text-xs font-semibold transition-colors"
        >
          Đã hiểu, xem lại đơn
        </button>
      </div>
    </div>
  )
}
