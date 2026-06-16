'use client'

import { AlertCircle, Phone, MapPin, ClipboardList } from 'lucide-react'
import { cn } from '@/lib/utils'
import type { PatientListItem } from '@/types/patient'

interface PatientCardProps {
  patient: PatientListItem
  isSelected: boolean
  onClick: () => void
}

const GENDER_LABEL: Record<string, string> = {
  Nam: 'Nam',
  Nu: 'Nữ',
  Khac: 'Khác',
}

const GENDER_CLS: Record<string, string> = {
  Nam: 'text-blue-500',
  Nu: 'text-pink-500',
  Khac: 'text-slate-500',
}

function getInitials(name: string): string {
  return name
    .split(' ')
    .slice(-2)
    .map((w) => w[0])
    .join('')
    .toUpperCase()
}

function getAge(ngaySinh: string | null): string {
  if (!ngaySinh) return '—'
  const birth = new Date(ngaySinh)
  const age = new Date().getFullYear() - birth.getFullYear()
  return `${age} tuổi`
}

// ─── PatientCard ──────────────────────────────────────────────────────────────

export function PatientCard({ patient, isSelected, onClick }: PatientCardProps) {
  const hasAllergy = patient.tienSuBenhs.some((t) => t.diUng)
  const allergies = patient.tienSuBenhs
    .flatMap((t) => (t.diUng ?? '').split(',').map((s) => s.trim()))
    .filter(Boolean)

  const avatarColor = isSelected ? 'bg-blue-600' : 'bg-slate-400'

  return (
    <button
      onClick={onClick}
      className={cn(
        'w-full text-left px-3 py-3 border-b border-slate-100 transition-colors',
        'focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-400',
        isSelected
          ? 'bg-blue-50 border-l-2 border-l-blue-500'
          : 'hover:bg-slate-50 border-l-2 border-l-transparent',
      )}
    >
      <div className="flex items-start gap-2.5">
        {/* Avatar */}
        <div
          className={cn(
            'shrink-0 w-9 h-9 rounded-full flex items-center justify-center',
            'text-white text-xs font-bold',
            avatarColor,
          )}
        >
          {getInitials(patient.hoTen)}
        </div>

        {/* Info */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="font-semibold text-slate-800 text-sm truncate">
              {patient.hoTen}
            </span>
            {hasAllergy && (
              <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full
                               bg-red-100 text-red-600 text-[10px] font-semibold shrink-0">
                <AlertCircle className="w-2.5 h-2.5" />
                Dị ứng
              </span>
            )}
          </div>

          <div className="flex items-center gap-2 mt-0.5 flex-wrap">
            <span className={cn('text-[11px] font-medium', GENDER_CLS[patient.gioiTinh])}>
              {GENDER_LABEL[patient.gioiTinh]}
            </span>
            <span className="text-[11px] text-slate-400">·</span>
            <span className="text-[11px] text-slate-500">{getAge(patient.ngaySinh)}</span>
          </div>

          {/* Contact & stats */}
          <div className="mt-1.5 space-y-0.5">
            {patient.soDienThoai && (
              <div className="flex items-center gap-1 text-[11px] text-slate-500">
                <Phone className="w-3 h-3 shrink-0" />
                <span className="font-mono">{patient.soDienThoai}</span>
              </div>
            )}
            {patient.diaChi && (
              <div className="flex items-center gap-1 text-[11px] text-slate-400 truncate">
                <MapPin className="w-3 h-3 shrink-0" />
                <span className="truncate">{patient.diaChi}</span>
              </div>
            )}
          </div>

          {/* Allergy tags & stats row */}
          <div className="mt-1.5 flex items-center justify-between gap-2">
            <div className="flex flex-wrap gap-1">
              {allergies.slice(0, 2).map((a) => (
                <span
                  key={a}
                  className="px-1.5 py-0.5 rounded text-[9px] font-medium
                             bg-red-50 text-red-500 border border-red-200"
                >
                  {a}
                </span>
              ))}
              {allergies.length > 2 && (
                <span className="text-[9px] text-red-400">+{allergies.length - 2}</span>
              )}
            </div>
            <div className="flex items-center gap-0.5 text-[10px] text-slate-400 shrink-0">
              <ClipboardList className="w-3 h-3" />
              <span>{patient._count.phieuKhams} lần KQ</span>
            </div>
          </div>
        </div>
      </div>

      {/* ID chip */}
      <div className="mt-1.5 ml-11 flex items-center gap-1">
        <span className="text-[9px] text-slate-300 uppercase">Số HS:</span>
        <span className="font-mono text-[10px] text-slate-300">{patient.maBN}</span>
      </div>
    </button>
  )
}
