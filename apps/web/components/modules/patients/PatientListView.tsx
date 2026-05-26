'use client'

import { useState, useCallback, useEffect, useRef } from 'react'
import { Search, UserPlus, Users, Loader2, X } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { ScrollArea } from '@/components/ui/scroll-area'
import { PatientCard } from '@/components/patients/PatientCard'
import { PatientDetail } from '@/components/patients/PatientDetail'
import { AllergyAlert } from '@/components/patients/AllergyAlert'
import { usePatientSearch, usePatientDetail } from '@/hooks/use-patients'
import { useAllergyCheck } from '@/hooks/use-allergy-check'
import { useWorkspaceStore } from '@/store/workspace.store'
import { cn } from '@/lib/utils'
import type { WorkspaceTab } from '@/types'

// ─── Debounce hook ────────────────────────────────────────────────────────────

function useDebounce<T>(value: T, delay: number): T {
  const [debounced, setDebounced] = useState(value)
  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay)
    return () => clearTimeout(timer)
  }, [value, delay])
  return debounced
}

// ─── PatientListView ──────────────────────────────────────────────────────────

export function PatientListView({ tab: _tab }: { tab: WorkspaceTab }) {
  const [rawQuery, setRawQuery] = useState('')
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const searchRef = useRef<HTMLInputElement>(null)

  const query = useDebounce(rawQuery, 280)
  const { setSelectionCount } = useWorkspaceStore()

  // ── Data hooks ─────────────────────────────────────────────────────────────
  const { data: patients = [], isLoading: isSearching } = usePatientSearch(query)
  const { data: selectedPatient, isLoading: isLoadingDetail } = usePatientDetail(selectedId)
  const allergyCheck = useAllergyCheck()

  // ── Selection sync with workspace toolbar ──────────────────────────────────
  useEffect(() => {
    setSelectionCount(selectedId ? 1 : 0)
  }, [selectedId, setSelectionCount])

  // ── Handlers ───────────────────────────────────────────────────────────────
  const handleSelect = useCallback((maBN: string) => {
    setSelectedId((prev: string | null) => (prev === maBN ? null : maBN))
  }, [])

  const handleClearSearch = useCallback(() => {
    setRawQuery('')
    searchRef.current?.focus()
  }, [])

  const handleAllergyCheck = useCallback(
    (tenThuocs: string[]) => {
      if (selectedId) allergyCheck.check(selectedId, tenThuocs)
    },
    [selectedId, allergyCheck],
  )

  // ── Render ─────────────────────────────────────────────────────────────────
  return (
    <div className="h-full flex overflow-hidden bg-white">

      {/* ═══════════════════════════════════════════════════════════════════ */}
      {/* LEFT PANEL: Search + Patient Card List                             */}
      {/* ═══════════════════════════════════════════════════════════════════ */}
      <aside className="w-80 shrink-0 flex flex-col border-r border-slate-200 bg-slate-50">

        {/* Search header */}
        <div className="shrink-0 p-3 border-b border-slate-200 bg-white">
          <div className="relative">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400 pointer-events-none" />
            <Input
              ref={searchRef}
              className="pl-8 pr-8 h-8 text-xs bg-slate-50 border-slate-200"
              placeholder="Tìm tên, SĐT, mã BN..."
              value={rawQuery}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setRawQuery(e.target.value)}
            />
            {rawQuery && (
              <button
                onClick={handleClearSearch}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400
                           hover:text-slate-600 transition-colors"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Count summary */}
          <div className="flex items-center justify-between mt-2 px-0.5">
            <div className="flex items-center gap-1 text-[11px] text-slate-400">
              {isSearching ? (
                <Loader2 className="w-3 h-3 animate-spin" />
              ) : (
                <Users className="w-3 h-3" />
              )}
              <span>
                {isSearching ? 'Đang tìm...' : `${patients.length} bệnh nhân`}
              </span>
            </div>
            <Button
              size="sm"
              className="h-6 text-[11px] px-2 gap-1"
              title="Thêm bệnh nhân mới (Ctrl+N)"
            >
              <UserPlus className="w-3 h-3" />
              Thêm mới
            </Button>
          </div>
        </div>

        {/* Patient card list */}
        <ScrollArea className="flex-1">
          {!isSearching && patients.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-40 gap-2">
              <Users className="w-8 h-8 text-slate-200" />
              <p className="text-xs text-slate-400">
                {rawQuery ? 'Không tìm thấy kết quả phù hợp' : 'Chưa có bệnh nhân'}
              </p>
            </div>
          ) : (
            patients.map((p) => (
              <PatientCard
                key={p.maBN}
                patient={p}
                isSelected={selectedId === p.maBN}
                onClick={() => handleSelect(p.maBN)}
              />
            ))
          )}
        </ScrollArea>
      </aside>

      {/* ═══════════════════════════════════════════════════════════════════ */}
      {/* RIGHT PANEL: Patient Detail                                        */}
      {/* ═══════════════════════════════════════════════════════════════════ */}
      <main className="flex-1 min-w-0 overflow-hidden">
        {isLoadingDetail ? (
          /* Loading skeleton */
          <div className="h-full flex items-center justify-center gap-2 text-slate-400">
            <Loader2 className="w-5 h-5 animate-spin" />
            <span className="text-sm">Đang tải hồ sơ...</span>
          </div>
        ) : selectedPatient ? (
          <PatientDetail
            patient={selectedPatient}
            onAllergyCheck={handleAllergyCheck}
            isCheckingAllergy={allergyCheck.isChecking}
          />
        ) : (
          /* Empty state */
          <div className={cn(
            'h-full flex flex-col items-center justify-center gap-3',
            'text-slate-300 select-none',
          )}>
            <div className="w-16 h-16 rounded-2xl bg-slate-100 flex items-center justify-center">
              <Users className="w-8 h-8" />
            </div>
            <div className="text-center">
              <p className="text-sm font-medium text-slate-400">
                Chọn một bệnh nhân để xem chi tiết
              </p>
              <p className="text-xs text-slate-300 mt-1">
                Tìm kiếm theo tên, số điện thoại hoặc mã BN ở cột bên trái
              </p>
            </div>
          </div>
        )}
      </main>

      {/* ═══════════════════════════════════════════════════════════════════ */}
      {/* ALLERGY ALERT OVERLAY                                              */}
      {/* ═══════════════════════════════════════════════════════════════════ */}
      <AllergyAlert
        isVisible={allergyCheck.isVisible}
        matched={allergyCheck.result?.matched ?? []}
        onDismiss={allergyCheck.dismiss}
      />
    </div>
  )
}
