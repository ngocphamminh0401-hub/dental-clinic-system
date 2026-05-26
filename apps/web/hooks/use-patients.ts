'use client'

import { useQuery } from '@tanstack/react-query'
import { useMemo } from 'react'
import type { Patient, PatientListItem } from '@/types/patient'
import { MOCK_LIST, MOCK_PATIENTS_DETAIL } from '@/lib/mock-patients'

// ─── usePatientSearch ─────────────────────────────────────────────────────────
// Tìm kiếm bệnh nhân theo query (tên/sdt/maBN).
// Thực tế: gọi GET /api/patients?q=...
// Hiện tại: lọc mock data trực tiếp.

export function usePatientSearch(q: string) {
  return useQuery<PatientListItem[]>({
    queryKey: ['patients', 'search', q],
    queryFn: async () => {
      // ── Thay bằng API thật khi backend sẵn sàng: ──
      // const result = await patientsApi.search({ q, limit: 50 })
      // return result.data

      await new Promise((r) => setTimeout(r, 120)) // giả lập latency

      if (!q.trim()) return MOCK_LIST

      const lower = q.toLowerCase()
      return MOCK_LIST.filter(
        (p) =>
          p.hoTen.toLowerCase().includes(lower) ||
          (p.soDienThoai ?? '').includes(lower) ||
          p.maBN.toLowerCase().includes(lower),
      )
    },
    staleTime: 30_000,
  })
}

// ─── usePatientDetail ─────────────────────────────────────────────────────────
// Lấy chi tiết bệnh nhân kèm tiền sử bệnh và phiếu khám.
// Thực tế: gọi GET /api/patients/:maBN

export function usePatientDetail(maBN: string | null) {
  return useQuery<Patient | null>({
    queryKey: ['patients', 'detail', maBN],
    queryFn: async () => {
      if (!maBN) return null

      // ── Thay bằng API thật: ──
      // return patientsApi.findOne(maBN)

      await new Promise((r) => setTimeout(r, 150))
      return MOCK_PATIENTS_DETAIL.find((p) => p.maBN === maBN) ?? null
    },
    enabled: !!maBN,
    staleTime: 60_000,
  })
}

// ─── usePatientAge ────────────────────────────────────────────────────────────

export function usePatientAge(ngaySinh: string | null): number | null {
  return useMemo(() => {
    if (!ngaySinh) return null
    const birth = new Date(ngaySinh)
    const today = new Date()
    let age = today.getFullYear() - birth.getFullYear()
    const monthDiff = today.getMonth() - birth.getMonth()
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) age--
    return age
  }, [ngaySinh])
}
