'use client'

import type { WorkspaceTab } from '@/types'
import { DashboardView } from '@/components/modules/dashboard/DashboardView'
import { PatientListView } from '@/components/modules/patients/PatientListView'
import { AppointmentCalendarView } from '@/components/modules/appointments/AppointmentCalendarView'
import { TreatmentRecordView } from '@/components/modules/treatments/TreatmentRecordView'
import { TreatmentRecordViewNKP } from '@/components/modules/treatments/TreatmentRecordViewNKP'
import { InvoiceListView } from '@/components/modules/finance/InvoiceListView'
import { BillingView } from '@/components/modules/finance/BillingView'
import { DebtManagementView } from '@/components/modules/finance/DebtManagementView'
import { RevenueDashboardView } from '@/components/modules/finance/RevenueDashboardView'
import { InventoryView } from '@/components/modules/inventory/InventoryView'
import { AdminView } from '@/components/modules/admin/AdminView'
import { PermissionMatrix } from '@/components/modules/admin/PermissionMatrix'
import { BackupManagerView } from '@/components/modules/admin/BackupManagerView'
import { AdminEmailAutoView } from '@/components/modules/admin/AdminEmailAutoView'
import { HRView } from '@/components/modules/hr/HRView'
import { ReportsView } from '@/components/modules/reports/ReportsView'
import { LabOrderListView } from '@/components/modules/labs/LabOrderListView'
import {
  CatalogView,
  CatalogTreatmentGroupsView,
  CatalogMaterialsView,
  CatalogSuppliersView,
  CatalogMedicinesView,
  CatalogAdviceView,
  CatalogRevenueCatsView,
  CatalogExpenseCatsView,
  CatalogPromotionsView,
  CatalogCustomerSourcesView,
} from '@/components/modules/catalog/CatalogView'
import { ComingSoonView } from './ComingSoonView'

// Đăng ký componentKey → React component
const REGISTRY: Record<string, React.ComponentType<{ tab: WorkspaceTab }>> = {
  dashboard: DashboardView,
  'patient-list': PatientListView,
  'appointment-calendar': AppointmentCalendarView,
  'treatment-list':   TreatmentRecordView,
  'treatment-record': TreatmentRecordViewNKP,
  'invoice-list': InvoiceListView,
  billing: BillingView,
  'debt-management': DebtManagementView,
  'revenue-dashboard': RevenueDashboardView,
  'inventory-dashboard': InventoryView,
  'inventory-catalog':   InventoryView,
  'inventory-receipt':   InventoryView,
  'inventory-issue':     InventoryView,
  'inventory-history':   InventoryView,
  'catalog-main':               CatalogView,
  'catalog-treatment-groups':   CatalogTreatmentGroupsView as React.ComponentType<{ tab: WorkspaceTab }>,
  'catalog-materials':          CatalogMaterialsView       as React.ComponentType<{ tab: WorkspaceTab }>,
  'catalog-suppliers':          CatalogSuppliersView       as React.ComponentType<{ tab: WorkspaceTab }>,
  'catalog-medicines':          CatalogMedicinesView       as React.ComponentType<{ tab: WorkspaceTab }>,
  'catalog-advice':             CatalogAdviceView          as React.ComponentType<{ tab: WorkspaceTab }>,
  'catalog-revenue':            CatalogRevenueCatsView     as React.ComponentType<{ tab: WorkspaceTab }>,
  'catalog-expenses':           CatalogExpenseCatsView     as React.ComponentType<{ tab: WorkspaceTab }>,
  'catalog-promotions':         CatalogPromotionsView      as React.ComponentType<{ tab: WorkspaceTab }>,
  'catalog-customer-sources':   CatalogCustomerSourcesView as React.ComponentType<{ tab: WorkspaceTab }>,
  'admin-panel':       AdminView,
  'admin-users':       AdminView,
  'admin-permissions': PermissionMatrix      as React.ComponentType<{ tab: WorkspaceTab }>,
  'admin-backup':      BackupManagerView     as React.ComponentType<{ tab: WorkspaceTab }>,
  'admin-email-auto':  AdminEmailAutoView    as React.ComponentType<{ tab: WorkspaceTab }>,
  'hr-panel': HRView,
  'hr-list': HRView,
  'reports-dashboard': ReportsView,
  'reports-overview': ReportsView,
  'lab-orders': LabOrderListView,
}

export function WorkspaceRenderer({ tab }: { tab: WorkspaceTab }) {
  const Component = REGISTRY[tab.componentKey]

  if (!Component) {
    return <ComingSoonView tab={tab} />
  }

  return <Component tab={tab} />
}
