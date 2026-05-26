export interface DailyRevenue {
  date: string
  revenue: number
  expense: number
  profit: number
}

export interface RevenueTotals {
  revenue: number
  expense: number
  profit: number
}

export interface RevenueData {
  daily: DailyRevenue[]
  totals: RevenueTotals
}

export interface PaymentMethodStat {
  method: string
  count: number
  amount: number
}

export interface DoctorStat {
  maNV: string
  hoTen: string
  count: number
}

export interface PatientReport {
  newPatients: number
  totalVisits: number
  byPaymentMethod: PaymentMethodStat[]
  byDoctor: DoctorStat[]
}

export interface MaterialItem {
  rank: number
  maVT: string
  tenVT: string
  donViTinh: string
  soLuong: number
  tongChiPhi: number
}

export interface DateRange {
  startDate: string
  endDate: string
}
