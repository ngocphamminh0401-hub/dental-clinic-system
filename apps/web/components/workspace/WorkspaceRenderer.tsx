'use client'

import type { WorkspaceTab } from '@/types'
import { DashboardView } from '@/components/modules/dashboard/DashboardView'
import { PatientListView } from '@/components/modules/patients/PatientListView'
import { AppointmentCalendarView } from '@/components/modules/appointments/AppointmentCalendarView'
import { TreatmentRecordView } from '@/components/modules/treatments/TreatmentRecordView'
import { InvoiceListView } from '@/components/modules/finance/InvoiceListView'
import { BillingView } from '@/components/modules/finance/BillingView'
import { DebtManagementView } from '@/components/modules/finance/DebtManagementView'
import { RevenueDashboardView } from '@/components/modules/finance/RevenueDashboardView'
import { InventoryView } from '@/components/modules/inventory/InventoryView'
import { AdminView } from '@/components/modules/admin/AdminView'
import { HRView } from '@/components/modules/hr/HRView'
import { ReportsView } from '@/components/modules/reports/ReportsView'
import { ComingSoonView } from './ComingSoonView'

// Đăng ký componentKey → React component
const REGISTRY: Record<string, React.ComponentType<{ tab: WorkspaceTab }>> = {
  dashboard: DashboardView,
  'patient-list': PatientListView,
  'appointment-calendar': AppointmentCalendarView,
  'treatment-list': TreatmentRecordView,
  'invoice-list': InvoiceListView,
  billing: BillingView,
  'debt-management': DebtManagementView,
  'revenue-dashboard': RevenueDashboardView,
  'inventory-list': InventoryView,
  'admin-panel': AdminView,
  'admin-users': AdminView,
  'hr-panel': HRView,
  'hr-list': HRView,
  'reports-dashboard': ReportsView,
  'reports-overview': ReportsView,
}

export function WorkspaceRenderer({ tab }: { tab: WorkspaceTab }) {
  const Component = REGISTRY[tab.componentKey]

  if (!Component) {
    return <ComingSoonView tab={tab} />
  }

  return <Component tab={tab} />
}
