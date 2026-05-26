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
  ghiChu?: string
}
