'use client'

import * as TabsPrimitive from '@radix-ui/react-tabs'
import { User, Activity, AlertCircle, Phone, Clock } from 'lucide-react'
import { cn } from '@/lib/utils'
import { PatientProfileTab } from './PatientProfileTab'
import { PatientTimelineTab } from './PatientTimelineTab'
import type { Patient } from '@/types/patient'

interface PatientDetailProps {
  patient: Patient
  onAllergyCheck: (tenThuocs: string[]) => void
  isCheckingAllergy: boolean
  activeTab?: 'profile' | 'timeline'
  onTabChange?: (tab: string) => void
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

const GENDER_MAP: Record<string, string> = { Nam: 'Nam', Nu: 'Nữ', Khac: 'Khác' }
const GENDER_CLS: Record<string, string> = {
  Nam: 'text-blue-600',
  Nu: 'text-pink-500',
  Khac: 'text-slate-500',
}

function getAge(ngaySinh: string | null): string {
  if (!ngaySinh) return ''
  const age = new Date().getFullYear() - new Date(ngaySinh).getFullYear()
  return `${age} tuổi`
}

function getInitials(name: string): string {
  return name.split(' ').slice(-2).map((w) => w[0]).join('').toUpperCase()
}

// ─── PatientDetail ────────────────────────────────────────────────────────────

export function PatientDetail({ patient, onAllergyCheck, isCheckingAllergy, activeTab, onTabChange }: PatientDetailProps) {
  const hasAllergy = patient.tienSuBenhs.some((t) => t.diUng)
  const allAllergyText = patient.tienSuBenhs
    .flatMap((t) => (t.diUng ?? '').split(',').map((s) => s.trim()))
    .filter(Boolean)
    .join(', ')

  return (
    <div className="h-full flex flex-col overflow-hidden">

      {/* ── Patient Header ────────────────────────────────────────────────── */}
      <div className="shrink-0 bg-gradient-to-r from-slate-50 to-blue-50 border-b border-slate-200 px-5 py-4">
        <div className="flex items-start gap-4">

          {/* Avatar */}
          <div className="w-12 h-12 rounded-xl bg-blue-600 flex items-center justify-center
                          text-white font-bold text-sm shrink-0 shadow-md shadow-blue-200">
            {getInitials(patient.hoTen)}
          </div>

          {/* Basic info */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="text-base font-bold text-slate-800 leading-tight">
                {patient.hoTen}
              </h2>
              {hasAllergy && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full
                                 bg-red-100 text-red-600 text-[10px] font-bold border border-red-300">
                  <AlertCircle className="w-3 h-3" />
                  CÓ DỊ ỨNG
                </span>
              )}
            </div>

            <div className="flex items-center gap-3 mt-1 flex-wrap text-xs text-slate-500">
              <span className={cn('font-semibold', GENDER_CLS[patient.gioiTinh])}>
                {GENDER_MAP[patient.gioiTinh]}
              </span>
              {patient.ngaySinh && (
                <>
                  <span className="text-slate-300">·</span>
                  <span>{getAge(patient.ngaySinh)}</span>
                </>
              )}
              {patient.soDienThoai && (
                <>
                  <span className="text-slate-300">·</span>
                  <span className="flex items-center gap-1">
                    <Phone className="w-3 h-3" />
                    <span className="font-mono">{patient.soDienThoai}</span>
                  </span>
                </>
              )}
              <span className="text-slate-300">·</span>
              <span className="font-mono text-slate-400">{patient.maBN}</span>
            </div>

            {/* Allergy summary banner */}
            {hasAllergy && allAllergyText && (
              <div className="mt-2 px-2.5 py-1.5 rounded-lg bg-red-50 border border-red-200
                              flex items-start gap-1.5">
                <AlertCircle className="w-3.5 h-3.5 text-red-500 shrink-0 mt-0.5" />
                <p className="text-[11px] text-red-600 leading-relaxed">
                  <span className="font-bold">Dị ứng: </span>
                  {allAllergyText}
                </p>
              </div>
            )}
          </div>

          {/* Stats */}
          <div className="shrink-0 text-right">
            <div className="flex items-center gap-1 text-[11px] text-slate-400">
              <Clock className="w-3 h-3" />
              <span>{patient.phieuKhams.length} lần khám</span>
            </div>
          </div>
        </div>
      </div>

      {/* ── Tabs ─────────────────────────────────────────────────────────── */}
      <TabsPrimitive.Root
        value={activeTab ?? 'profile'}
        onValueChange={onTabChange}
        defaultValue="profile"
        className="flex-1 flex flex-col overflow-hidden"
      >
        <TabsPrimitive.List
          className="shrink-0 flex border-b border-slate-200 bg-white px-4 gap-0"
        >
          <TabsPrimitive.Trigger
            value="profile"
            className={cn(
              'flex items-center gap-1.5 px-4 py-2.5 text-xs font-semibold',
              'border-b-2 border-transparent transition-colors',
              'text-slate-500 hover:text-slate-700',
              'data-[state=active]:border-blue-500 data-[state=active]:text-blue-600',
            )}
          >
            <User className="w-3.5 h-3.5" />
            Hồ sơ &amp; Tiền sử
          </TabsPrimitive.Trigger>

          <TabsPrimitive.Trigger
            value="timeline"
            className={cn(
              'flex items-center gap-1.5 px-4 py-2.5 text-xs font-semibold',
              'border-b-2 border-transparent transition-colors',
              'text-slate-500 hover:text-slate-700',
              'data-[state=active]:border-blue-500 data-[state=active]:text-blue-600',
            )}
          >
            <Activity className="w-3.5 h-3.5" />
            Lịch sử điều trị
            {patient.phieuKhams.length > 0 && (
              <span className="ml-0.5 px-1.5 py-0.5 rounded-full bg-slate-100
                               text-slate-500 text-[10px]">
                {patient.phieuKhams.length}
              </span>
            )}
          </TabsPrimitive.Trigger>
        </TabsPrimitive.List>

        <TabsPrimitive.Content
          value="profile"
          className="flex-1 overflow-hidden outline-none"
        >
          <PatientProfileTab
            patient={patient}
            onAllergyCheck={onAllergyCheck}
            isCheckingAllergy={isCheckingAllergy}
          />
        </TabsPrimitive.Content>

        <TabsPrimitive.Content
          value="timeline"
          className="flex-1 overflow-hidden outline-none"
        >
          <PatientTimelineTab phieuKhams={patient.phieuKhams} />
        </TabsPrimitive.Content>
      </TabsPrimitive.Root>
    </div>
  )
}
