import type { ModuleDefinition, ModuleId, SubView, ToolbarItem } from '@/types'

// ─── Shared toolbar items tái sử dụng ─────────────────────────────────────────
const sep: ToolbarItem = { kind: 'separator' }

const btn = (
  id: string,
  label: string,
  iconName: string,
  opts: Partial<Extract<ToolbarItem, { kind: 'button' }>> = {},
): ToolbarItem => ({ kind: 'button', id, label, iconName, ...opts })

// ─── Module Definitions ───────────────────────────────────────────────────────
export const MODULES: ModuleDefinition[] = [
  // ── 1. Tổng Quan ──────────────────────────────────────────────────────────
  {
    id: 'dashboard',
    label: 'Tổng Quan',
    iconName: 'LayoutDashboard',
    accentBg: 'bg-slate-600',
    accentText: 'text-white',
    defaultComponentKey: 'dashboard',
    defaultTabTitle: 'Bảng điều khiển',
    toolbarItems: [
      btn('refresh', 'Làm mới', 'RefreshCw'),
      sep,
      btn('print', 'In báo cáo', 'Printer'),
    ],
  },

  // ── 2. Hệ Thống (admin) ────────────────────────────────────────────────────
  {
    id: 'admin',
    label: 'Hệ Thống',
    iconName: 'ShieldCheck',
    accentBg: 'bg-rose-600',
    accentText: 'text-white',
    defaultComponentKey: 'admin-users',
    defaultTabTitle: 'Quản trị hệ thống',
    noDefaultTab: true,
    toolbarItems: [],
    subViews: [
      { id: 'backup',           label: 'Sao lưu dữ liệu',         iconName: 'Database',       componentKey: 'admin-backup',           tabTitle: 'Sao lưu dữ liệu' },
      { id: 'restore',          label: 'Khôi phục dữ liệu',        iconName: 'RotateCcw',      componentKey: 'admin-restore',          tabTitle: 'Khôi phục dữ liệu' },
      { id: 'change-password',  label: 'Đổi mật khẩu',            iconName: 'KeyRound',       componentKey: 'admin-change-password',  tabTitle: 'Đổi mật khẩu' },
      { id: 'staff',            label: 'Quản lý nhân viên',        iconName: 'UserCog',        componentKey: 'admin-users',            tabTitle: 'Quản lý nhân viên' },
      { id: 'permissions',      label: 'Phân quyền chức năng',     iconName: 'Lock',           componentKey: 'admin-permissions',      tabTitle: 'Tài khoản - Phân quyền' },
      { id: 'clinic-info',      label: 'Thông tin phòng khám',     iconName: 'Building2',      componentKey: 'admin-clinic-info',      tabTitle: 'Thông tin phòng khám' },
      { id: 'sms-birthday',     label: 'Tin nhắn sinh nhật',       iconName: 'MessageCircle',  componentKey: 'admin-sms-birthday',     tabTitle: 'Tin nhắn sinh nhật' },
      { id: 'sms-appointment',  label: 'Tin nhắn lịch hẹn',       iconName: 'CalendarClock',  componentKey: 'admin-sms-appointment',  tabTitle: 'Tin nhắn lịch hẹn' },
      { id: 'sms-promo',        label: 'Tin nhắn quảng cáo',      iconName: 'Megaphone',      componentKey: 'admin-sms-promo',        tabTitle: 'Tin nhắn quảng cáo' },
      { id: 'email-auto',       label: 'Thiết lập email tự động',  iconName: 'Mail',           componentKey: 'admin-email-auto',       tabTitle: 'Thiết lập email tự động' },
    ] satisfies SubView[],
  },

  // ── 3. Danh Mục ───────────────────────────────────────────────────────────
  {
    id: 'catalog',
    label: 'Danh Mục',
    iconName: 'BookOpen',
    accentBg: 'bg-teal-600',
    accentText: 'text-white',
    defaultComponentKey: 'catalog-main',
    defaultTabTitle: 'Danh mục',
    noDefaultTab: true,
    toolbarItems: [
      btn('add', 'Thêm', 'Plus', { shortcut: 'Ctrl+N' }),
      btn('edit', 'Sửa', 'Pencil', { requiresSelection: true }),
      btn('delete', 'Xóa', 'Trash2', { variant: 'destructive', requiresSelection: true }),
      sep,
      btn('save', 'Lưu', 'Save', { shortcut: 'Ctrl+S' }),
      btn('refresh', 'Tải lại', 'RefreshCw'),
    ],
    subViews: [
      { id: 'treatment-groups', label: 'Nhóm thủ thuật',             iconName: 'Stethoscope',   componentKey: 'catalog-treatment-groups', tabTitle: 'Nhóm thủ thuật' },
      { id: 'materials',        label: 'Vật liệu - Vật tư tiêu hao', iconName: 'Package',        componentKey: 'catalog-materials',        tabTitle: 'Vật liệu - Vật tư tiêu hao' },
      { id: 'suppliers',        label: 'Nhà cung cấp Labo',          iconName: 'Building2',      componentKey: 'catalog-suppliers',        tabTitle: 'Nhà cung cấp Labo' },
      { id: 'medicines',        label: 'Thuốc - Mẫu đơn thuốc',      iconName: 'Pill',           componentKey: 'catalog-medicines',        tabTitle: 'Thuốc - Mẫu đơn thuốc' },
      { id: 'advice',           label: 'Danh mục lời dặn',           iconName: 'MessageSquare',  componentKey: 'catalog-advice',           tabTitle: 'Danh mục lời dặn' },
      { id: 'revenue-cats',     label: 'Các khoản thu',              iconName: 'TrendingUp',     componentKey: 'catalog-revenue',          tabTitle: 'Các khoản thu' },
      { id: 'expense-cats',     label: 'Các khoản chi',              iconName: 'TrendingDown',   componentKey: 'catalog-expenses',         tabTitle: 'Các khoản chi' },
      { id: 'promotions',       label: 'Chương trình khuyến mại',    iconName: 'Tag',            componentKey: 'catalog-promotions',       tabTitle: 'Chương trình khuyến mãi' },
      { id: 'customer-sources', label: 'Nguồn khách hàng',           iconName: 'Users',          componentKey: 'catalog-customer-sources', tabTitle: 'Nguồn khách hàng' },
    ] satisfies SubView[],
  },

  // ── 4. Hồ Sơ Bệnh Án (patients) ───────────────────────────────────────────
  {
    id: 'patients',
    label: 'Hồ Sơ Bệnh Án',
    iconName: 'FolderOpen',
    accentBg: 'bg-blue-600',
    accentText: 'text-white',
    defaultComponentKey: 'patient-list',
    defaultTabTitle: 'Danh sách bệnh nhân',
    noDefaultTab: true,
    toolbarItems: [
      btn('add', 'Thêm mới', 'UserPlus', { shortcut: 'Ctrl+N' }),
      btn('edit', 'Chỉnh sửa', 'Pencil', { shortcut: 'Ctrl+E', requiresSelection: true }),
      btn('delete', 'Xóa', 'Trash2', { variant: 'destructive', requiresSelection: true }),
      sep,
      btn('save', 'Lưu', 'Save', { shortcut: 'Ctrl+S' }),
      btn('refresh', 'Tải lại', 'RefreshCw'),
      sep,
      btn('print', 'In', 'Printer', { requiresSelection: true }),
      btn('export', 'Xuất Excel', 'FileSpreadsheet'),
    ],
    subViews: [
      { id: 'patient-register',  label: 'Đăng ký khám bệnh',        iconName: 'ClipboardPlus',  componentKey: 'patient-list',         tabTitle: 'Danh sách bệnh nhân' },
      { id: 'treatment',         label: 'Khám bệnh điều trị',       iconName: 'Stethoscope',    componentKey: 'treatment-list',       tabTitle: 'Hồ sơ điều trị' },
      { id: 'prescription',      label: 'Danh mục đơn thuốc',       iconName: 'Pill',           componentKey: 'catalog-medicines',    tabTitle: 'Thuốc - Mẫu đơn thuốc' },
      { id: 'appointment-list',  label: 'Danh sách lịch hẹn',       iconName: 'CalendarDays',   componentKey: 'appointment-calendar', tabTitle: 'Lịch hẹn' },
      { id: 'lab-orders',        label: 'Đặt xưởng (Labo)',          iconName: 'FlaskConical',   componentKey: 'lab-orders',           tabTitle: 'Quản lý đặt xưởng' },
    ] satisfies SubView[],
  },

  // ── 5. Tài Chính ──────────────────────────────────────────────────────────
  {
    id: 'finance',
    label: 'Tài Chính',
    iconName: 'CircleDollarSign',
    accentBg: 'bg-amber-600',
    accentText: 'text-white',
    defaultComponentKey: 'invoice-list',
    defaultTabTitle: 'Hóa đơn & Thanh toán',
    toolbarItems: [
      btn('add', 'Tạo hóa đơn', 'ReceiptText', { shortcut: 'Ctrl+N' }),
      btn('edit', 'Chỉnh sửa', 'Pencil', { requiresSelection: true }),
      btn('delete', 'Xóa', 'Trash2', { variant: 'destructive', requiresSelection: true }),
      sep,
      btn('pay', 'Thu tiền', 'CreditCard', { requiresSelection: true }),
      btn('refresh', 'Tải lại', 'RefreshCw'),
      sep,
      btn('invoices', 'Hóa đơn', 'ClipboardList'),
      btn('debt', 'Công nợ', 'Landmark'),
      btn('revenue', 'Doanh thu', 'TrendingUp'),
      btn('expenses', 'Phiếu chi', 'Receipt'),
      sep,
      btn('print', 'In hóa đơn', 'Printer', { requiresSelection: true }),
      btn('export', 'Xuất Excel', 'FileSpreadsheet'),
    ],
  },

  // ── 6. Chăm Sóc Khách Hàng (appointments) ─────────────────────────────────
  {
    id: 'appointments',
    label: 'Chăm Sóc KH',
    iconName: 'HeartHandshake',
    accentBg: 'bg-purple-600',
    accentText: 'text-white',
    defaultComponentKey: 'appointment-calendar',
    defaultTabTitle: 'Lịch hẹn',
    toolbarItems: [
      btn('add', 'Đặt lịch', 'CalendarPlus', { shortcut: 'Ctrl+N' }),
      sep,
      btn('today', 'Hôm nay', 'CalendarCheck'),
      btn('refresh', 'Tải lại', 'RefreshCw'),
      sep,
      btn('confirm', 'Xác nhận', 'CheckCircle', { requiresSelection: true }),
      btn('remind', 'Nhắc lịch', 'BellRing', { requiresSelection: true }),
      sep,
      btn('export-excel', 'Xuất Excel', 'FileSpreadsheet'),
      btn('send-sms', 'Gửi tin tất cả', 'MessageSquare'),
      sep,
      btn('print', 'In lịch', 'Printer'),
    ],
  },

  // ── 7. Kho Vật Tư ─────────────────────────────────────────────────────────
  {
    id: 'inventory',
    label: 'Kho Vật Tư',
    iconName: 'Package',
    accentBg: 'bg-orange-600',
    accentText: 'text-white',
    defaultComponentKey: 'inventory-dashboard',
    defaultTabTitle: 'Quản lý kho',
    noDefaultTab: true,
    toolbarItems: [],
    subViews: [
      { id: 'dashboard', label: 'Tổng quan',   iconName: 'LayoutDashboard', componentKey: 'inventory-dashboard', tabTitle: 'Tổng quan kho' },
      { id: 'catalog',   label: 'Danh mục VT', iconName: 'Package',         componentKey: 'inventory-catalog',   tabTitle: 'Danh mục vật tư' },
      { id: 'receipt',   label: 'Nhập kho',    iconName: 'PackageOpen',     componentKey: 'inventory-receipt',   tabTitle: 'Nhập kho' },
      { id: 'issue',     label: 'Xuất kho',    iconName: 'PackageCheck',    componentKey: 'inventory-issue',     tabTitle: 'Xuất kho' },
      { id: 'history',   label: 'Lịch sử',     iconName: 'History',         componentKey: 'inventory-history',   tabTitle: 'Lịch sử kho' },
    ] satisfies SubView[],
  },

  // ── 8. Báo Cáo - Thống Kê ─────────────────────────────────────────────────
  {
    id: 'reports',
    label: 'Báo Cáo - TK',
    iconName: 'BarChart3',
    accentBg: 'bg-indigo-600',
    accentText: 'text-white',
    defaultComponentKey: 'reports-overview',
    defaultTabTitle: 'Báo cáo & Thống kê',
    noDefaultTab: true,
    toolbarItems: [],
    subViews: [
      { id: 'patient-visits',   label: 'DS bệnh nhân khám bệnh',    iconName: 'Users',            componentKey: 'report-patient-visits',  tabTitle: 'Danh sách bệnh nhân khám bệnh' },
      { id: 'patient-debt',     label: 'DS bệnh nhân nợ tiền',      iconName: 'UserMinus',        componentKey: 'report-patient-debt',    tabTitle: 'Danh sách bệnh nhân nợ tiền' },
      { id: 'revenue-collect',  label: 'DS thu tiền khám bệnh',     iconName: 'BadgeDollarSign',  componentKey: 'report-revenue-collect', tabTitle: 'Danh sách thu tiền khám bệnh' },
      { id: 'by-staff',         label: 'Báo cáo thủ thuật theo NV', iconName: 'BarChart2',        componentKey: 'report-by-staff',        tabTitle: 'Báo cáo thủ thuật theo nhân viên' },
      { id: 'by-group',         label: 'Báo cáo thủ thuật theo nhóm', iconName: 'BarChart3',      componentKey: 'report-by-group',        tabTitle: 'Báo cáo thủ thuật theo nhóm' },
      { id: 'revenue-summary',  label: 'Báo cáo tổng hợp thu chi',  iconName: 'TrendingUp',       componentKey: 'reports-overview',       tabTitle: 'Báo cáo tổng hợp thu chi' },
    ] satisfies SubView[],
  },

  // ── 9. Nhân Sự ────────────────────────────────────────────────────────────
  {
    id: 'hr',
    label: 'Nhân Sự',
    iconName: 'UserCog',
    accentBg: 'bg-cyan-600',
    accentText: 'text-white',
    defaultComponentKey: 'hr-list',
    defaultTabTitle: 'Quản lý nhân sự',
    toolbarItems: [
      btn('add', 'Thêm NV', 'UserPlus', { shortcut: 'Ctrl+N' }),
      btn('edit', 'Chỉnh sửa', 'Pencil', { requiresSelection: true }),
      btn('delete', 'Xóa', 'Trash2', { variant: 'destructive', requiresSelection: true }),
      sep,
      btn('schedule', 'Lịch làm việc', 'CalendarRange'),
      btn('attendance', 'Chấm công', 'ClipboardCheck'),
      btn('leave', 'Nghỉ phép', 'Umbrella'),
      btn('refresh', 'Tải lại', 'RefreshCw'),
      sep,
      btn('salary', 'Tính lương', 'Banknote'),
      btn('performance', 'Hiệu suất', 'BarChart2'),
      sep,
      btn('export', 'Xuất Excel', 'FileSpreadsheet'),
    ],
  },

  // ── Hidden: Điều Trị (now a sub-view of Hồ Sơ Bệnh Án) ───────────────────
  {
    id: 'treatments',
    label: 'Điều Trị',
    iconName: 'Stethoscope',
    accentBg: 'bg-emerald-600',
    accentText: 'text-white',
    defaultComponentKey: 'treatment-list',
    defaultTabTitle: 'Hồ sơ điều trị',
    hidden: true,
    toolbarItems: [
      btn('add', 'Tạo hồ sơ', 'FilePlus', { shortcut: 'Ctrl+N' }),
      btn('edit', 'Chỉnh sửa', 'Pencil', { requiresSelection: true }),
      sep,
      btn('save', 'Lưu', 'Save', { shortcut: 'Ctrl+S' }),
      btn('refresh', 'Tải lại', 'RefreshCw'),
      sep,
      btn('prescription', 'Kê đơn thuốc', 'Pill', { requiresSelection: true }),
      btn('teeth-chart', 'Sơ đồ răng', 'ScanLine', { requiresSelection: true }),
      btn('xray', 'X-Quang', 'Image', { requiresSelection: true }),
      sep,
      btn('print-record', 'In hồ sơ', 'Printer', { requiresSelection: true }),
      btn('print-appt', 'In giấy hẹn', 'FileText', { requiresSelection: true }),
    ],
  },
]

export const getModule = (id: ModuleId): ModuleDefinition =>
  MODULES.find(m => m.id === id) ?? MODULES[0]
