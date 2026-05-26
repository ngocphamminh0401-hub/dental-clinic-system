export type VaiTro = 'admin' | 'bacsi' | 'letan' | 'ketoan' | 'kithuat'

export interface AccountItem {
  maTK: string
  tenDangNhap: string
  vaiTro: VaiTro
  trangThai: number
  ngayTao: string
  nhanVien: {
    maNV: string
    hoTen: string
    chucVu: string
    soDienThoai?: string
    email?: string
  } | null
}

export interface PermissionRow {
  tenChucNang: string
  quyenXem: boolean
  quyenThem: boolean
  quyenSua: boolean
  quyenXoa: boolean
}

export interface SystemLogItem {
  id: string
  maTK?: string
  action: string
  entity: string
  details?: Record<string, unknown>
  timestamp: string
  ipAddress?: string
  taiKhoan?: {
    tenDangNhap: string
    nhanVien?: { hoTen: string } | null
  } | null
}

export interface SystemLogResult {
  items: SystemLogItem[]
  total: number
}

export interface ServiceCatalogItem {
  maThuThuat: string
  tenThuThuat: string
  nhom?: string | null
  giaDichVu: number
  thoiGianThucHien?: number | null
  moTa?: string | null
  trangThai: number
}

export interface ServiceCatalogResult {
  items: ServiceCatalogItem[]
  total: number
}

export interface BackupRecord {
  id: string
  filename: string
  filepath: string
  size: number
  timestamp: string
  type: 'auto' | 'manual'
  status: 'success' | 'failed'
  error?: string
}

export interface CreateAccountPayload {
  tenDangNhap: string
  matKhau: string
  vaiTro: VaiTro
  hoTen: string
  chucVu: string
  soDienThoai?: string
  email?: string
}
