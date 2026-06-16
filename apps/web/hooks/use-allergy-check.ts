'use client'

import { useState, useCallback } from 'react'
import type { AllergyCheckResult } from '@/types/patient'
import { patientsApi } from '@/lib/api'

interface AllergyCheckState {
  isChecking: boolean
  result: AllergyCheckResult | null
  isVisible: boolean
}

interface UseAllergyCheckReturn extends AllergyCheckState {
  check: (maBN: string, tenThuocs: string[]) => Promise<void>
  dismiss: () => void
}

export function useAllergyCheck(): UseAllergyCheckReturn {
  const [state, setState] = useState<AllergyCheckState>({
    isChecking: false,
    result: null,
    isVisible: false,
  })

  const check = useCallback(async (maBN: string, tenThuocs: string[]) => {
    setState((s) => ({ ...s, isChecking: true, isVisible: false, result: null }))
    try {
      const result = await patientsApi.checkAllergy(maBN, tenThuocs)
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
