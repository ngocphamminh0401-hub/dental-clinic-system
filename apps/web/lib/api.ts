import type {
  Patient,
  PatientSearchResult,
  AllergyCheckResult,
  PatientFormValues,
  CreatePatientPayload,
} from '@/types/patient'
import type {
  DateRange,
  MaterialItem,
  PatientReport,
  RevenueData,
} from '@/types/reports'
import type {
  AttendanceListResult,
  BulkSchedulePayload,
  EmployeeItem,
  EmployeeListResult,
  LeaveItem,
  LeaveListResult,
  PerformanceData,
  ScheduleItem,
} from '@/types/hr'
import type {
  AccountItem,
  BackupRecord,
  CreateAccountPayload,
  PermissionRow,
  ServiceCatalogItem,
  ServiceCatalogResult,
  SystemLogResult,
} from '@/types/admin'
import type { AppointmentFormValues, AppointmentItem, DoctorItem } from '@/types/appointment'
import type {
  DentalChartTooth,
  TreatmentRecordPayload,
  UploadResult,
} from '@/types/treatment'
import type {
  CollectDebtPayload,
  CreateExpensePayload,
  DebtListResult,
  DeleteInvoicePayload,
  DraftInvoice,
  ExpenseCategory,
  ExpenseListResult,
  FinanceSummary,
  InvoiceListResult,
  KhoanChiItem,
  ProcessPaymentPayload,
  RevenueReport,
  ThanhToanItem,
  UnbilledTreatmentItem,
  UpdateExpensePayload,
  UpdateInvoicePayload,
} from '@/types/finance'
import type {
  CreateIssuePayload,
  CreateReceiptPayload,
  ExpiringItem,
  GroupStatRow,
  InventoryStats,
  IssueItem,
  IssueListResult,
  LowStockItem,
  MonthlyStatRow,
  PayDebtPayload,
  ReceiptItem,
  ReceiptListResult,
  SupplierItem,
  SupplyListResult,
  SupplyStockInfo,
} from '@/types/inventory'
import type {
  CreateLabOrderPayload,
  LabOrderItem,
  LabOrderListResult,
  QueryLabOrderParams,
  UpdateLabOrderStatusPayload,
} from '@/types/lab-order'

const BASE = '/api'

function getToken(): string | null {
  if (typeof window === 'undefined') return null
  try {
    const raw = localStorage.getItem('dental-auth')
    return raw ? ((JSON.parse(raw)?.state?.accessToken as string) ?? null) : null
  } catch {
    return null
  }
}

function authHeaders(extra: Record<string, string> = {}): Record<string, string> {
  const token = getToken()
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...extra,
  }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    ...init,
    headers: {
      ...authHeaders(),
      ...(init?.headers as Record<string, string> | undefined),
    },
  })
  if (res.status === 401) {
    // Token hết hạn — xoá auth và reload về trang login
    localStorage.removeItem('dental-auth')
    window.location.reload()
    throw new Error('Phiên đăng nhập đã hết hạn')
  }
  if (!res.ok) {
    const err = await res.json().catch(() => ({ message: res.statusText }))
    throw new Error(err.message ?? 'API error')
  }
  if (res.status === 204) return undefined as T
  const text = await res.text()
  return (text ? JSON.parse(text) : undefined) as T
}

async function upload<T>(path: string, body: FormData): Promise<T> {
  const token = getToken()
  const res = await fetch(`${BASE}${path}`, {
    method: 'POST',
    headers: token ? { Authorization: `Bearer ${token}` } : {},
    body,
  })
  if (res.status === 401) {
    localStorage.removeItem('dental-auth')
    window.location.reload()
    throw new Error('Phiên đăng nhập đã hết hạn')
  }
  if (!res.ok) {
    const err = await res.json().catch(() => ({ message: res.statusText }))
    throw new Error(err.message ?? 'API error')
  }
  return res.json() as Promise<T>
}

// ─── Patients ─────────────────────────────────────────────────────────────────

export const patientsApi = {
  search(params: { q?: string; page?: number; limit?: number }): Promise<PatientSearchResult> {
    const qs = new URLSearchParams()
    if (params.q) qs.set('q', params.q)
    if (params.page) qs.set('page', String(params.page))
    if (params.limit) qs.set('limit', String(params.limit))
    return request<PatientSearchResult>(`/patients?${qs}`)
  },

  findOne(maBN: string): Promise<Patient> {
    return request<Patient>(`/patients/${maBN}`)
  },

  create(data: CreatePatientPayload): Promise<Patient> {
    return request<Patient>('/patients', {
      method: 'POST',
      body: JSON.stringify(data),
    })
  },

  update(maBN: string, data: Partial<PatientFormValues>): Promise<Patient> {
    return request<Patient>(`/patients/${maBN}`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    })
  },

  checkAllergy(maBN: string, tenThuocs: string[]): Promise<AllergyCheckResult> {
    return request<AllergyCheckResult>('/patients/check-allergy', {
      method: 'POST',
      body: JSON.stringify({ maBN, tenThuocs }),
    })
  },

  getDentalChart(maBN: string): Promise<DentalChartTooth[]> {
    return request<DentalChartTooth[]>(`/patients/${maBN}/dental-chart`)
  },

  delete(maBN: string): Promise<void> {
    return request<void>(`/patients/${maBN}`, { method: 'DELETE' })
  },

  listVisits(params: { fromDate: string; toDate: string }): Promise<import('@/hooks/use-patients').VisitListItem[]> {
    const qs = new URLSearchParams({ fromDate: params.fromDate, toDate: params.toDate })
    return request(`/patients/visits?${qs}`)
  },
}

// ─── Appointments ───────────────────────────────────────────────────────────

export const appointmentsApi = {
  list(params?: { start?: string; end?: string; maBN?: string }): Promise<AppointmentItem[]> {
    const qs = new URLSearchParams()
    if (params?.start) qs.set('start', params.start)
    if (params?.end) qs.set('end', params.end)
    if (params?.maBN) qs.set('maBN', params.maBN)
    const suffix = qs.toString() ? `?${qs}` : ''
    return request<AppointmentItem[]>(`/appointments${suffix}`)
  },

  create(data: AppointmentFormValues): Promise<AppointmentItem> {
    return request<AppointmentItem>('/appointments', {
      method: 'POST',
      body: JSON.stringify(data),
    })
  },

  update(maLH: string, data: Partial<AppointmentFormValues>): Promise<AppointmentItem> {
    return request<AppointmentItem>(`/appointments/${maLH}`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    })
  },

  remove(maLH: string): Promise<{ maLH: string }> {
    return request<{ maLH: string }>(`/appointments/${maLH}`, { method: 'DELETE' })
  },

  listDoctors(): Promise<DoctorItem[]> {
    return request<DoctorItem[]>('/appointments/doctors')
  },

  confirm(maLH: string, ghiChu?: string): Promise<AppointmentItem> {
    return request<AppointmentItem>(`/appointments/${maLH}/confirm`, {
      method: 'POST',
      body: JSON.stringify({ ghiChu }),
    })
  },

  remind(maLH: string): Promise<{ ok: boolean; maLH: string }> {
    return request<{ ok: boolean; maLH: string }>(`/appointments/${maLH}/remind`, {
      method: 'POST',
    })
  },
}

// ─── Finance ──────────────────────────────────────────────────────────────

export const financeApi = {
  generateDraft(maPK: string): Promise<DraftInvoice> {
    return request<DraftInvoice>(`/invoices/generate/${maPK}`)
  },

  listInvoices(params?: {
    page?: number
    limit?: number
    trangThai?: string
    tuNgay?: string
    denNgay?: string
  }): Promise<InvoiceListResult> {
    const qs = new URLSearchParams()
    if (params?.page) qs.set('page', String(params.page))
    if (params?.limit) qs.set('limit', String(params.limit))
    if (params?.trangThai) qs.set('trangThai', params.trangThai)
    if (params?.tuNgay) qs.set('tuNgay', params.tuNgay)
    if (params?.denNgay) qs.set('denNgay', params.denNgay)
    const suffix = qs.toString() ? `?${qs}` : ''
    return request<InvoiceListResult>(`/invoices${suffix}`)
  },

  getInvoice(maTT: string): Promise<ThanhToanItem> {
    return request<ThanhToanItem>(`/invoices/${maTT}`)
  },

  updateInvoice(maTT: string, payload: UpdateInvoicePayload): Promise<ThanhToanItem> {
    return request<ThanhToanItem>(`/invoices/${maTT}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    })
  },

  deleteInvoice(maTT: string, payload: DeleteInvoicePayload): Promise<void> {
    return request<void>(`/invoices/${maTT}`, {
      method: 'DELETE',
      body: JSON.stringify(payload),
    })
  },

  listUnbilledTreatments(maBN: string): Promise<UnbilledTreatmentItem[]> {
    return request<UnbilledTreatmentItem[]>(`/invoices/unbilled-treatments/${maBN}`)
  },

  createInvoice(payload: ProcessPaymentPayload): Promise<ThanhToanItem> {
    return request<ThanhToanItem>('/payments', {
      method: 'POST',
      body: JSON.stringify(payload),
    })
  },

  collectPayment(maTT: string, payload: CollectDebtPayload): Promise<ThanhToanItem> {
    return request<ThanhToanItem>(`/payments/${maTT}/collect`, {
      method: 'POST',
      body: JSON.stringify(payload),
    })
  },

  listDebts(params?: {
    trangThai?: string
    page?: number
    limit?: number
  }): Promise<DebtListResult> {
    const qs = new URLSearchParams()
    if (params?.trangThai) qs.set('trangThai', params.trangThai)
    if (params?.page) qs.set('page', String(params.page))
    if (params?.limit) qs.set('limit', String(params.limit))
    const suffix = qs.toString() ? `?${qs}` : ''
    return request<DebtListResult>(`/debts${suffix}`)
  },

  getRevenueReport(params?: {
    tuNgay?: string
    denNgay?: string
    theo?: string
  }): Promise<RevenueReport> {
    const qs = new URLSearchParams()
    if (params?.tuNgay) qs.set('tuNgay', params.tuNgay)
    if (params?.denNgay) qs.set('denNgay', params.denNgay)
    if (params?.theo) qs.set('theo', params.theo)
    const suffix = qs.toString() ? `?${qs}` : ''
    return request<RevenueReport>(`/reports/revenue${suffix}`)
  },

  getFinanceSummary(params?: { tuNgay?: string; denNgay?: string }): Promise<FinanceSummary> {
    const qs = new URLSearchParams()
    if (params?.tuNgay) qs.set('tuNgay', params.tuNgay)
    if (params?.denNgay) qs.set('denNgay', params.denNgay)
    const suffix = qs.toString() ? `?${qs}` : ''
    return request<FinanceSummary>(`/reports/finance-summary${suffix}`)
  },

  listExpenseCategories(): Promise<ExpenseCategory[]> {
    return request<ExpenseCategory[]>('/expense-categories')
  },

  listExpenses(params?: {
    page?: number
    limit?: number
    maKhoanChi?: string
    tuNgay?: string
    denNgay?: string
  }): Promise<ExpenseListResult> {
    const qs = new URLSearchParams()
    if (params?.page) qs.set('page', String(params.page))
    if (params?.limit) qs.set('limit', String(params.limit))
    if (params?.maKhoanChi) qs.set('maKhoanChi', params.maKhoanChi)
    if (params?.tuNgay) qs.set('tuNgay', params.tuNgay)
    if (params?.denNgay) qs.set('denNgay', params.denNgay)
    const suffix = qs.toString() ? `?${qs}` : ''
    return request<ExpenseListResult>(`/expenses${suffix}`)
  },

  createExpense(payload: CreateExpensePayload): Promise<KhoanChiItem> {
    return request<KhoanChiItem>('/expenses', {
      method: 'POST',
      body: JSON.stringify(payload),
    })
  },

  updateExpense(maKC: number, payload: UpdateExpensePayload): Promise<KhoanChiItem> {
    return request<KhoanChiItem>(`/expenses/${maKC}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    })
  },

  deleteExpense(maKC: number): Promise<void> {
    return request<void>(`/expenses/${maKC}`, { method: 'DELETE' })
  },
}

// ─── Inventory ────────────────────────────────────────────────────────────

export const inventoryApi = {
  getStats(): Promise<InventoryStats> {
    return request<InventoryStats>('/inventory/stats')
  },

  getLowStock(): Promise<LowStockItem[]> {
    return request<LowStockItem[]>('/inventory/alerts/low-stock')
  },

  getExpiring(days?: number): Promise<ExpiringItem[]> {
    const suffix = days ? `?days=${days}` : ''
    return request<ExpiringItem[]>(`/inventory/alerts/expiring${suffix}`)
  },

  createSupply(payload: import('@/types/inventory').CreateSupplyPayload): Promise<import('@/types/inventory').SupplyItem> {
    return request<import('@/types/inventory').SupplyItem>('/inventory/supplies', {
      method: 'POST',
      body: JSON.stringify(payload),
    })
  },

  listSupplies(params?: {
    q?: string
    maNhom?: string
    lowStock?: boolean
    page?: number
    limit?: number
    sortBy?: string
    sortDir?: string
  }): Promise<SupplyListResult> {
    const qs = new URLSearchParams()
    if (params?.q) qs.set('q', params.q)
    if (params?.maNhom) qs.set('maNhom', params.maNhom)
    if (params?.lowStock) qs.set('lowStock', 'true')
    if (params?.page) qs.set('page', String(params.page))
    if (params?.limit) qs.set('limit', String(params.limit))
    if (params?.sortBy) qs.set('sortBy', params.sortBy)
    if (params?.sortDir) qs.set('sortDir', params.sortDir)
    const suffix = qs.toString() ? `?${qs}` : ''
    return request<SupplyListResult>(`/inventory/supplies${suffix}`)
  },

  listSuppliers(loai?: 'VatTu' | 'Labo'): Promise<SupplierItem[]> {
    const suffix = loai ? `?loai=${loai}` : ''
    return request<SupplierItem[]>(`/inventory/suppliers${suffix}`)
  },

  listReceipts(params?: { page?: number; limit?: number }): Promise<ReceiptListResult> {
    const qs = new URLSearchParams()
    if (params?.page) qs.set('page', String(params.page))
    if (params?.limit) qs.set('limit', String(params.limit))
    const suffix = qs.toString() ? `?${qs}` : ''
    return request<ReceiptListResult>(`/inventory/receipts${suffix}`)
  },

  getReceipt(maNK: string): Promise<ReceiptItem> {
    return request<ReceiptItem>(`/inventory/receipts/${maNK}`)
  },

  createReceipt(payload: CreateReceiptPayload): Promise<ReceiptItem> {
    return request<ReceiptItem>('/inventory/receipts', {
      method: 'POST',
      body: JSON.stringify(payload),
    })
  },

  listIssues(params?: { page?: number; limit?: number }): Promise<IssueListResult> {
    const qs = new URLSearchParams()
    if (params?.page) qs.set('page', String(params.page))
    if (params?.limit) qs.set('limit', String(params.limit))
    const suffix = qs.toString() ? `?${qs}` : ''
    return request<IssueListResult>(`/inventory/issues${suffix}`)
  },

  getIssue(maXK: string): Promise<IssueItem> {
    return request<IssueItem>(`/inventory/issues/${maXK}`)
  },

  createIssue(payload: CreateIssuePayload): Promise<IssueItem> {
    return request<IssueItem>('/inventory/issues', {
      method: 'POST',
      body: JSON.stringify(payload),
    })
  },

  getMonthlyStats(period?: import('@/types/inventory').ChartPeriod): Promise<MonthlyStatRow[]> {
    const suffix = period ? `?period=${period}` : ''
    return request<MonthlyStatRow[]>(`/inventory/stats/monthly${suffix}`)
  },

  getGroupStats(): Promise<GroupStatRow[]> {
    return request<GroupStatRow[]>('/inventory/stats/by-group')
  },

  getTop5Supplies(period?: import('@/types/inventory').ChartPeriod): Promise<import('@/types/inventory').Top5SupplyRow[]> {
    const suffix = period ? `?period=${period}` : ''
    return request<import('@/types/inventory').Top5SupplyRow[]>(`/inventory/stats/top5${suffix}`)
  },

  getSupplyStock(maVT: string): Promise<SupplyStockInfo> {
    return request<SupplyStockInfo>(`/inventory/supplies/${encodeURIComponent(maVT)}`)
  },

  paySupplierDebt(
    maNCC: string,
    payload: PayDebtPayload,
  ): Promise<{ maNCC: string; tenNCC: string; duNo: number }> {
    return request(`/inventory/suppliers/${encodeURIComponent(maNCC)}/pay-debt`, {
      method: 'POST',
      body: JSON.stringify(payload),
    })
  },
}

// ─── Admin ────────────────────────────────────────────────────────────────────

export const adminApi = {
  listAccounts(): Promise<AccountItem[]> {
    return request<AccountItem[]>('/admin/accounts')
  },

  createAccount(payload: CreateAccountPayload): Promise<AccountItem> {
    return request<AccountItem>('/admin/accounts', { method: 'POST', body: JSON.stringify(payload) })
  },

  updateAccount(maTK: string, payload: Partial<{ trangThai: boolean; matKhau: string; hoTen: string; chucVu: string }>): Promise<AccountItem> {
    return request<AccountItem>(`/admin/accounts/${maTK}`, { method: 'PATCH', body: JSON.stringify(payload) })
  },

  getPermissions(maTK: string): Promise<PermissionRow[]> {
    return request<PermissionRow[]>(`/admin/accounts/${maTK}/permissions`)
  },

  updatePermissions(maTK: string, permissions: PermissionRow[]): Promise<PermissionRow[]> {
    return request<PermissionRow[]>(`/admin/accounts/${maTK}/permissions`, {
      method: 'PUT',
      body: JSON.stringify({ permissions }),
    })
  },

  listServices(params?: { q?: string; nhom?: string; page?: number }): Promise<ServiceCatalogResult> {
    const qs = new URLSearchParams()
    if (params?.q) qs.set('q', params.q)
    if (params?.nhom) qs.set('nhom', params.nhom)
    if (params?.page) qs.set('page', String(params.page))
    const suffix = qs.toString() ? `?${qs}` : ''
    return request<ServiceCatalogResult>(`/admin/services${suffix}`)
  },

  createService(payload: Partial<ServiceCatalogItem>): Promise<ServiceCatalogItem> {
    return request<ServiceCatalogItem>('/admin/services', { method: 'POST', body: JSON.stringify(payload) })
  },

  updateService(maThuThuat: string, payload: Partial<ServiceCatalogItem>): Promise<ServiceCatalogItem> {
    return request<ServiceCatalogItem>(`/admin/services/${maThuThuat}`, { method: 'PATCH', body: JSON.stringify(payload) })
  },

  listLogs(params?: { maTK?: string; tuNgay?: string; denNgay?: string; action?: string; page?: number }): Promise<SystemLogResult> {
    const qs = new URLSearchParams()
    if (params?.maTK) qs.set('maTK', params.maTK)
    if (params?.tuNgay) qs.set('tuNgay', params.tuNgay)
    if (params?.denNgay) qs.set('denNgay', params.denNgay)
    if (params?.action) qs.set('action', params.action)
    if (params?.page) qs.set('page', String(params.page))
    const suffix = qs.toString() ? `?${qs}` : ''
    return request<SystemLogResult>(`/admin/logs${suffix}`)
  },

  triggerBackup(): Promise<BackupRecord> {
    return request<BackupRecord>('/admin/backup', { method: 'POST' })
  },

  getBackupHistory(): Promise<BackupRecord[]> {
    return request<BackupRecord[]>('/admin/backup/history')
  },

  restoreBackup(id: string): Promise<{ ok: boolean; message: string }> {
    return request<{ ok: boolean; message: string }>(`/admin/backup/restore/${id}`, { method: 'POST' })
  },
}

// ─── HR ───────────────────────────────────────────────────────────────────────

export const hrApi = {
  listEmployees(params?: { q?: string; page?: number }): Promise<EmployeeListResult> {
    const qs = new URLSearchParams()
    if (params?.q) qs.set('q', params.q)
    if (params?.page) qs.set('page', String(params.page))
    const suffix = qs.toString() ? `?${qs}` : ''
    return request<EmployeeListResult>(`/hr/employees${suffix}`)
  },

  getEmployee(maNV: string): Promise<EmployeeItem> {
    return request<EmployeeItem>(`/hr/employees/${maNV}`)
  },

  updateEmployee(maNV: string, payload: Partial<EmployeeItem>): Promise<EmployeeItem> {
    return request<EmployeeItem>(`/hr/employees/${maNV}`, { method: 'PATCH', body: JSON.stringify(payload) })
  },

  getSchedules(params: { tuNgay: string; denNgay: string; maNV?: string }): Promise<ScheduleItem[]> {
    const qs = new URLSearchParams({ tuNgay: params.tuNgay, denNgay: params.denNgay })
    if (params.maNV) qs.set('maNV', params.maNV)
    return request<ScheduleItem[]>(`/hr/schedules?${qs}`)
  },

  bulkCreateSchedules(payload: BulkSchedulePayload): Promise<ScheduleItem[]> {
    return request<ScheduleItem[]>('/hr/schedules/bulk-create', { method: 'POST', body: JSON.stringify(payload) })
  },

  deleteSchedule(maLich: string): Promise<void> {
    return request<void>(`/hr/schedules/${maLich}`, { method: 'DELETE' })
  },

  listAttendance(params?: { maNV?: string; thang?: number; nam?: number; page?: number }): Promise<AttendanceListResult> {
    const qs = new URLSearchParams()
    if (params?.maNV) qs.set('maNV', params.maNV)
    if (params?.thang) qs.set('thang', String(params.thang))
    if (params?.nam) qs.set('nam', String(params.nam))
    if (params?.page) qs.set('page', String(params.page))
    const suffix = qs.toString() ? `?${qs}` : ''
    return request<AttendanceListResult>(`/hr/attendance${suffix}`)
  },

  listLeaves(params?: { maNV?: string; trangThaiDuyet?: string; page?: number }): Promise<LeaveListResult> {
    const qs = new URLSearchParams()
    if (params?.maNV) qs.set('maNV', params.maNV)
    if (params?.trangThaiDuyet) qs.set('trangThaiDuyet', params.trangThaiDuyet)
    if (params?.page) qs.set('page', String(params.page))
    const suffix = qs.toString() ? `?${qs}` : ''
    return request<LeaveListResult>(`/hr/leaves${suffix}`)
  },

  approveLeave(maNP: string, payload: { trangThaiDuyet: 'DaDuyet' | 'TuChoi' }): Promise<LeaveItem> {
    return request<LeaveItem>(`/hr/leaves/${maNP}/approve`, { method: 'PATCH', body: JSON.stringify(payload) })
  },

  getPerformance(maNV: string, params?: { thang?: number; nam?: number }): Promise<PerformanceData> {
    const qs = new URLSearchParams()
    if (params?.thang) qs.set('thang', String(params.thang))
    if (params?.nam) qs.set('nam', String(params.nam))
    const suffix = qs.toString() ? `?${qs}` : ''
    return request<PerformanceData>(`/hr/performance/${maNV}${suffix}`)
  },

  getPayrollPreview(params?: { thang?: number; nam?: number }): Promise<PerformanceData[]> {
    const qs = new URLSearchParams()
    if (params?.thang) qs.set('thang', String(params.thang))
    if (params?.nam) qs.set('nam', String(params.nam))
    const suffix = qs.toString() ? `?${qs}` : ''
    return request<PerformanceData[]>(`/hr/payroll${suffix}`)
  },
}

// ─── Treatment Records ─────────────────────────────────────────────────────

export const treatmentsApi = {
  listProcedures(): Promise<ServiceCatalogItem[]> {
    return request<ServiceCatalogItem[]>('/treatment-records/procedures')
  },

  createRecord(payload: TreatmentRecordPayload) {
    return request('/treatment-records', {
      method: 'POST',
      body: JSON.stringify(payload),
    })
  },

  async uploadImage(file: File): Promise<UploadResult> {
    const form = new FormData()
    form.append('file', file)
    const result = await upload<UploadResult>('/treatment-records/uploads', form)
    const url = result.url.startsWith('http') ? result.url : `${BASE}${result.url}`
    return { ...result, url }
  },
}

// ─── Reports ──────────────────────────────────────────────────────────────────

function qs(range: DateRange) {
  return `?startDate=${range.startDate}&endDate=${range.endDate}`
}

export const reportsApi = {
  getRevenue: (range: DateRange) =>
    request<RevenueData>(`/reports/revenue${qs(range)}`),

  getPatients: (range: DateRange) =>
    request<PatientReport>(`/reports/patients${qs(range)}`),

  getMaterials: (range: DateRange) =>
    request<MaterialItem[]>(`/reports/materials${qs(range)}`),

  async downloadExcel(range: DateRange): Promise<void> {
    const res = await fetch(`${BASE}/reports/export/excel${qs(range)}`)
    if (!res.ok) throw new Error('Export failed')
    const blob = await res.blob()
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    const stamp = range.endDate.replace(/-/g, '')
    a.href = url
    a.download = `BaoCao_ThienNhan_${stamp}.xlsx`
    a.click()
    URL.revokeObjectURL(url)
  },

  async downloadPdf(range: DateRange): Promise<void> {
    const res = await fetch(`${BASE}/reports/export/pdf${qs(range)}`)
    if (!res.ok) throw new Error('Export failed')
    const blob = await res.blob()
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    const stamp = range.endDate.replace(/-/g, '')
    a.href = url
    a.download = `BaoCao_ThienNhan_${stamp}.pdf`
    a.click()
    URL.revokeObjectURL(url)
  },
}

// ─── Lab Orders (Đặt xưởng) ────────────────────────────────────────────────────

export const labOrdersApi = {
  list(params?: QueryLabOrderParams): Promise<LabOrderListResult> {
    const qs = new URLSearchParams()
    if (params?.trangThai) qs.set('trangThai', params.trangThai)
    if (params?.maNV) qs.set('maNV', params.maNV)
    if (params?.ngayGiaoHen) qs.set('ngayGiaoHen', params.ngayGiaoHen)
    if (params?.page) qs.set('page', String(params.page))
    if (params?.limit) qs.set('limit', String(params.limit))
    const suffix = qs.toString() ? `?${qs}` : ''
    return request<LabOrderListResult>(`/lab-orders${suffix}`)
  },

  getOne(maPL: string): Promise<LabOrderItem> {
    return request<LabOrderItem>(`/lab-orders/${maPL}`)
  },

  create(payload: CreateLabOrderPayload): Promise<LabOrderItem> {
    return request<LabOrderItem>('/lab-orders', {
      method: 'POST',
      body: JSON.stringify(payload),
    })
  },

  updateStatus(maPL: string, payload: UpdateLabOrderStatusPayload): Promise<LabOrderItem> {
    return request<LabOrderItem>(`/lab-orders/${maPL}/status`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    })
  },
}
