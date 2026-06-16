export type PhuongThucThanhToan = 'TienMat' | 'ChuyenKhoan' | 'The' | 'Khac'
export type TrangThaiThanhToan = 'ChuaThanhToan' | 'DaThanhToan' | 'No'
export type TrangThaiCongNo = 'ChuaThu' | 'DaThu' | 'QuaHan'

export interface DraftInvoiceItem {
  ten: string
  viTriRang?: string
  donViTinh?: string
  soLuong: number
  donGia: number
  thanhTien: number
}

export interface DraftInvoice {
  maPK: string
  benhNhan: { maBN: string; hoTen: string; soDienThoai?: string }
  nhanVien: { maNV: string; hoTen: string; chucVu: string }
  ngayKham: string
  chiTietDichVu: DraftInvoiceItem[]
  chiTietThuoc: DraftInvoiceItem[]
  tongTienDichVu: number
  tongTienThuoc: number
  tongTien: number
  daCoHoaDon: boolean
  maTT: string | null
}

export interface KhoanThuItem {
  maKT: number
  soTien: number
  phuongThuc: PhuongThucThanhToan
  ngay: string
  ghiChu?: string
  nhanVien?: { hoTen: string }
}

export interface CongNoItem {
  maCN: string
  maTT: string
  soTienNo: number
  ngayPhatSinh: string
  ngayHen?: string | null
  ngayThu?: string | null
  trangThai: TrangThaiCongNo
  ghiChu?: string
  thanhToan?: ThanhToanItem
}

export interface ThanhToanItem {
  maTT: string
  maPK: string
  tongTienDichVu: number
  tongTienThuoc: number
  tongTien: number
  giamGia: number
  lyDoGiamGia?: string | null
  thanhTienThuc: number
  daThanhToan: number
  conLai: number
  phuongThuc: PhuongThucThanhToan
  ngayThanhToan: string
  trangThai: TrangThaiThanhToan
  ghiChu?: string
  phieuKham?: {
    benhNhan?: { maBN: string; hoTen: string; soDienThoai?: string }
  }
  nhanVien?: { hoTen: string }
  congNo?: CongNoItem | null
  khoanThus?: KhoanThuItem[]
}

export interface UnbilledTreatmentItem {
  maPK: string
  ngayKham: string
  soDichVu: number
  tenDichVu: string
  tongTienDichVu: number
  tongTienThuoc: number
  tongTien: number
}

export interface FinanceSummary {
  tuNgay: string
  denNgay: string
  tongDoanhThu: number
  tongChiPhi: number
  tongConNo: number
}

export interface InvoiceListResult {
  total: number
  page: number
  limit: number
  items: ThanhToanItem[]
}

export interface DebtListResult {
  total: number
  page: number
  limit: number
  items: CongNoItem[]
}

export interface RevenueReport {
  tongHoaDon: number
  tongDoanhThu: number
  tongThanhTienThuc: number
  tongConNo: number
  byPeriod: { period: string; doanhThu: number }[]
  byPhuongThuc: { phuongThuc: string; soTien: number }[]
  byNhanVien: { maNV: string; hoTen: string; soTien: number }[]
}

export interface ProcessPaymentPayload {
  maPK: string
  maNV: string
  tongTienDichVu: number
  tongTienThuoc: number
  giamGia?: number
  lyDoGiamGia?: string
  soTienThu: number
  phuongThuc: PhuongThucThanhToan
  ngayHenTra?: string
  ghiChu?: string
}

export interface CollectDebtPayload {
  maNV: string
  soTien: number
  phuongThuc: PhuongThucThanhToan
  ngay?: string
  ghiChu?: string
}

export interface UpdateInvoicePayload {
  tongTienDichVu?: number
  tongTienThuoc?: number
  giamGia?: number
  lyDoGiamGia?: string
  phuongThuc?: PhuongThucThanhToan
  ngayHenTra?: string
  ghiChu?: string
}

export interface DeleteInvoicePayload {
  lyDo: string
  maPin: string
}

export interface ExpenseCategory {
  maKhoanChi: string
  tenKhoanChi: string
  moTa?: string | null
  trangThai: number
}

export interface KhoanChiItem {
  maKC: number
  maKhoanChi: string
  maNV: string
  soTien: number
  phuongThuc: PhuongThucThanhToan
  ngay: string
  hoaDonChungTu?: string | null
  ghiChu?: string | null
  danhMucKhoanChi?: { maKhoanChi: string; tenKhoanChi: string }
  nhanVien?: { hoTen: string }
}

export interface ExpenseListResult {
  total: number
  page: number
  limit: number
  items: KhoanChiItem[]
}

export interface CreateExpensePayload {
  maKhoanChi: string
  maNV: string
  soTien: number
  phuongThuc: PhuongThucThanhToan
  ngay: string
  hoaDonChungTu?: string
  ghiChu?: string
}

export type UpdateExpensePayload = Partial<CreateExpensePayload>
