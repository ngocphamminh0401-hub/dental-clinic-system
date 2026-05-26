'use client'

import { useState, useCallback } from 'react'
import type { AllergyCheckResult } from '@/types/patient'
import { MOCK_PATIENTS_DETAIL } from '@/lib/mock-patients'

interface AllergyCheckState {
  isChecking: boolean
  result: AllergyCheckResult | null
  isVisible: boolean
}

interface UseAllergyCheckReturn extends AllergyCheckState {
  check: (maBN: string, tenThuocs: string[]) => Promise<void>
  dismiss: () => void
}

// ─── useAllergyCheck ──────────────────────────────────────────────────────────
// Custom hook kiểm tra dị ứng thuốc cho bệnh nhân.
// Thực tế: gọi POST /api/patients/check-allergy
// Hiện tại: kiểm tra trực tiếp trên mock data.

export function useAllergyCheck(): UseAllergyCheckReturn {
  const [state, setState] = useState<AllergyCheckState>({
    isChecking: false,
    result: null,
    isVisible: false,
  })

  const check = useCallback(async (maBN: string, tenThuocs: string[]) => {
    setState((s) => ({ ...s, isChecking: true, isVisible: false, result: null }))

    try {
      // ── Thay bằng API thật khi backend sẵn sàng: ──
      // const result = await patientsApi.checkAllergy(maBN, tenThuocs)

      await new Promise((r) => setTimeout(r, 400))

      // Mock logic: lấy diUng của bệnh nhân rồi so sánh
      const patient = MOCK_PATIENTS_DETAIL.find((p) => p.maBN === maBN)
      const allergyText = (patient?.tienSuBenhs ?? [])
        .map((t) => t.diUng ?? '')
        .join(',')
        .toLowerCase()

      const allergyTokens = allergyText
        .split(/[,;\n/]+/)
        .map((s) => s.trim())
        .filter(Boolean)

      const matched = tenThuocs.filter((thuoc) => {
        const lower = thuoc.toLowerCase().trim()
        return allergyTokens.some(
          (token) => token.includes(lower) || lower.includes(token),
        )
      })

      const result: AllergyCheckResult = { hasAllergy: matched.length > 0, matched }

      setState({ isChecking: false, result, isVisible: result.hasAllergy })
    } catch {
      setState({ isChecking: false, result: null, isVisible: false })
    }
  }, [])

  const dismiss = useCallback(() => {
    setState((s) => ({ ...s, isVisible: false }))
  }, [])

  return { ...state, check, dismiss }
}
