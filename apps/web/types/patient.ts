// ─── Enums ────────────────────────────────────────────────────────────────────

export type GioiTinh = 'Nam' | 'Nu' | 'Khac'
export type TrangThaiDieuTri = 'DaThucHien' | 'ChuaThucHien' | 'HuyBo'

// ─── Sub-entities ─────────────────────────────────────────────────────────────

export interface TienSuBenh {
  maTS: string
  maBN: string
  loaiBenh: string | null
  moTa: string | null
  diUng: string | null
  dangDieuTri: string | null
  thuocDangDung: string | null
  ngayGhi: string
  nguoiGhi: string | null
}

export interface ChiTietDieuTri {
  maCTDT: string
  maThuThuat: string
  viTriRang: string | null
  soLuong: number
  donGia: number
  thanhTien: number
  trangThai: TrangThaiDieuTri
  thuThuat: { tenThuThuat: string }
}

export interface PhieuKham {
  maPK: string
  maBN: string
  maNV: string
  maLH: string | null
  ngayKham: string
  trieuChung: string | null
  chuanDoan: string | null
  viTriRangDieuTri: string | null
  keHoachDieuTri: string | null
  luuY: string | null
  ngayTaiKham: string | null
  ngayTao: string
  nhanVien: { hoTen: string; chucVu: string }
  chiTietDieuTris: ChiTietDieuTri[]
}

// ─── Patient (full detail) ────────────────────────────────────────────────────

export interface Patient {
  maBN: string
  maTK: string | null
  hoTen: string
  ngaySinh: string | null
  gioiTinh: GioiTinh
  diaChi: string | null
  soDienThoai: string | null
  email: string | null
  ngheNghiep: string | null
  nguoiLienHe: string | null
  sdtNguoiLienHe: string | null
  nguonKhachHang: string | null
  ngayTao: string
  ngayCapNhat: string | null
  tienSuBenhs: TienSuBenh[]
  phieuKhams: PhieuKham[]
}

// ─── Patient list item (from search API) ──────────────────────────────────────

export interface PatientListItem {
  maBN: string
  hoTen: string
  ngaySinh: string | null
  gioiTinh: GioiTinh
  soDienThoai: string | null
  email: string | null
  diaChi: string | null
  nguonKhachHang: string | null
  ngayTao: string
  tienSuBenhs: { diUng: string | null }[]
  _count: { phieuKhams: number }
}

// ─── API response shapes ──────────────────────────────────────────────────────

export interface PatientSearchResult {
  data: PatientListItem[]
  total: number
  page: number
  limit: number
  totalPages: number
}

export interface AllergyCheckResult {
  hasAllergy: boolean
  matched: string[]
}

// ─── Form shapes ──────────────────────────────────────────────────────────────

export interface PatientFormValues {
  hoTen: string
  ngaySinh: string
  gioiTinh: GioiTinh
  soDienThoai: string
  email: string
  diaChi: string
  ngheNghiep: string
  nguoiLienHe: string
  sdtNguoiLienHe: string
  nguonKhachHang: string
}

export interface CreatePatientPayload extends PatientFormValues {
  tienSuBenh?: {
    loaiBenh?: string
    moTa?: string
    diUng?: string
    dangDieuTri?: string
    thuocDangDung?: string
  }
}
