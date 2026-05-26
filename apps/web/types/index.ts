// ─── Module IDs ───────────────────────────────────────────────────────────────
export type ModuleId =
  | 'dashboard'
  | 'patients'
  | 'appointments'
  | 'treatments'
  | 'finance'
  | 'inventory'
  | 'hr'
  | 'reports'
  | 'admin'

// ─── Workspace Tab ────────────────────────────────────────────────────────────
export interface WorkspaceTab {
  id: string
  title: string
  moduleId: ModuleId
  componentKey: string
  isDirty: boolean
  closeable: boolean
  params?: Record<string, unknown>
}

// ─── Toolbar ──────────────────────────────────────────────────────────────────
export type ToolbarItem =
  | {
      kind: 'button'
      id: string
      label: string
      iconName: string
      variant?: 'default' | 'secondary' | 'destructive' | 'outline' | 'ghost'
      shortcut?: string
      requiresSelection?: boolean
      tooltip?: string
    }
  | { kind: 'separator' }

// ─── Module Definition ────────────────────────────────────────────────────────
export interface ModuleDefinition {
  id: ModuleId
  label: string
  iconName: string
  accentBg: string   // active ribbon bg class
  accentText: string // active ribbon text class
  defaultComponentKey: string
  defaultTabTitle: string
  toolbarItems: ToolbarItem[]
}

export type { AppointmentItem, AppointmentFormValues, DoctorItem, TrangThaiLichHen } from './appointment'
export type {
  DentalChartTooth,
  ToothStatus,
  TreatmentDetailItem,
  TreatmentRecordPayload,
  ToothUpdateItem,
  PrescriptionItem,
  UploadResult,
} from './treatment'
