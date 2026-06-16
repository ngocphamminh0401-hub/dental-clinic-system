'use client'

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useMemo } from 'react'
import type { Patient, PatientListItem, CreatePatientPayload } from '@/types/patient'
import { patientsApi } from '@/lib/api'

// ─── usePatientSearch ─────────────────────────────────────────────────────────

export function usePatientSearch(q: string) {
  return useQuery<PatientListItem[]>({
    queryKey: ['patients', 'search', q],
    queryFn: async () => {
      const result = await patientsApi.search({ q: q.trim() || undefined, limit: 50 })
      return result.data
    },
    staleTime: 30_000,
  })
}

// ─── usePatientDetail ─────────────────────────────────────────────────────────

export function usePatientDetail(maBN: string | null) {
  return useQuery<Patient | null>({
    queryKey: ['patients', 'detail', maBN],
    queryFn: async () => {
      if (!maBN) return null
      return patientsApi.findOne(maBN)
    },
    enabled: !!maBN,
    staleTime: 60_000,
  })
}

// ─── useCreatePatient ─────────────────────────────────────────────────────────

export function useCreatePatient() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (payload: CreatePatientPayload) => patientsApi.create(payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['patients', 'search'] })
    },
  })
}

// ─── useVisitList ─────────────────────────────────────────────────────────────

export interface VisitListItem {
  maPK: string
  maBN: string
  ngayKham: string
  hoTen: string
  namSinh: number | null
  diaChi: string | null
  soDienThoai: string | null
  tenThuThuat: string | null
  noiDung: string | null
  bacSiKham: string | null
}

export function useVisitList(fromDate: string | null, toDate: string | null) {
  return useQuery<VisitListItem[]>({
    queryKey: ['visits', 'list', fromDate, toDate],
    queryFn: async () => {
      if (!fromDate || !toDate) return []
      return patientsApi.listVisits({ fromDate, toDate })
    },
    enabled: !!fromDate && !!toDate,
    staleTime: 30_000,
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
