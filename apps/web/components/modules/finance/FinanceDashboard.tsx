'use client'

import { useQuery } from '@tanstack/react-query'
import { Wallet, AlertCircle, TrendingDown, Loader2 } from 'lucide-react'
import { financeApi } from '@/lib/api'

const fmt = (n: number) =>
  new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(n)

export function FinanceDashboard() {
  const { data, isLoading } = useQuery({
    queryKey: ['finance-summary'],
    queryFn: () => financeApi.getFinanceSummary(),
    staleTime: 30_000,
  })

  const cards = [
    {
      label: 'Doanh thu tháng này',
      value: data ? fmt(data.tongDoanhThu) : '—',
      icon: Wallet,
      color: 'text-green-700',
      bg: 'bg-green-50 border-green-200',
    },
    {
      label: 'Tổng công nợ',
      value: data ? fmt(data.tongConNo) : '—',
      icon: AlertCircle,
      color: 'text-red-700',
      bg: 'bg-red-50 border-red-200',
    },
    {
      label: 'Chi phí tháng này',
      value: data ? fmt(data.tongChiPhi) : '—',
      icon: TrendingDown,
      color: 'text-amber-700',
      bg: 'bg-amber-50 border-amber-200',
    },
  ]

  return (
    <div className="bg-white border-b px-3 py-2">
      <div className="grid grid-cols-3 gap-3">
        {cards.map((card) => (
          <div key={card.label} className={`rounded-lg border p-2.5 ${card.bg}`}>
            <div className="flex items-center gap-2 mb-1">
              <card.icon className={`h-3.5 w-3.5 ${card.color}`} />
              <span className="text-[10px] text-slate-500 uppercase tracking-wide font-medium">
                {card.label}
              </span>
            </div>
            {isLoading ? (
              <Loader2 className="h-4 w-4 animate-spin text-slate-300" />
            ) : (
              <p className={`text-base font-bold ${card.color} truncate`}>{card.value}</p>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}
