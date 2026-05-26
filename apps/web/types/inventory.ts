export type LyDoXuatKho = 'DieuTri' | 'HuHong' | 'ThanhLy' | 'Khac'

export interface SupplyItem {
  maVT: string
  tenVT: string
  donViTinh: string
  tonKho: number
  tonToiThieu: number
  giaNhap: number
  viTriLuu?: string | null
  hanSuDung?: string | null
  maNhom?: string | null
  maNCC?: string | null
  isLowStock: boolean
  danhMucVatTieu?: { tenNhom: string } | null
  nhaCungCap?: { tenNCC: string } | null
}

export interface SupplyListResult {
  total: number
  page: number
  limit: number
  items: SupplyItem[]
}

export interface LowStockItem {
  id: string
  ten: string
  loai: 'vatTieu' | 'thuoc'
  tonKho: number
  tonToiThieu: number
  donViTinh: string
}

export interface ExpiringItem {
  maVT: string
  tenVT: string
  soLuong: number
  hanSuDung: string
  trangThai: 'expired' | 'expiring'
}

export interface InventoryStats {
  tongGiaTri: number
  soMatHangSapHet: number
  soHangCanDate: number
}

export interface SupplierItem {
  maNCC: string
  tenNCC: string
  loai: string
}

// ─── Receipt (Phiếu nhập kho) ────────────────────────────────────────────────

export interface ReceiptDetailItem {
  maCTNK: string
  maVT: string
  soLuong: number
  donGia: number
  thanhTien: number
  hanSuDung?: string | null
  vatTieu?: { tenVT: string; donViTinh: string }
}

export interface ReceiptItem {
  maNK: string
  maNV: string
  maNCC?: string | null
  ngayNhap: string
  soHoaDon?: string | null
  tongGiaTri: number
  ghiChu?: string | null
  nhanVien?: { hoTen: string }
  nhaCungCap?: { tenNCC: string } | null
  chiTietNhapKhos?: ReceiptDetailItem[]
  _count?: { chiTietNhapKhos: number }
}

export interface ReceiptListResult {
  total: number
  page: number
  limit: number
  items: ReceiptItem[]
}

export interface CreateReceiptPayload {
  maNV: string
  maNCC?: string
  ngayNhap?: string
  soHoaDon?: string
  ghiChu?: string
  chiTiet: Array<{
    maVT: string
    soLuong: number
    donGia: number
    hanSuDung?: string
  }>
}

// ─── Issue (Phiếu xuất kho) ──────────────────────────────────────────────────

export interface IssueDetailItem {
  maCTXK: string
  maVT: string
  soLuong: number
  donGia: number
  ghiChu?: string | null
  vatTieu?: { tenVT: string; donViTinh: string }
}

export interface IssueItem {
  maXK: string
  maNV: string
  maPK?: string | null
  ngayXuat: string
  lyDo: LyDoXuatKho
  ghiChu?: string | null
  nhanVien?: { hoTen: string }
  chiTietXuatKhos?: IssueDetailItem[]
  _count?: { chiTietXuatKhos: number }
}

export interface IssueListResult {
  total: number
  page: number
  limit: number
  items: IssueItem[]
}

export interface CreateIssuePayload {
  maNV: string
  maPK?: string
  ngayXuat?: string
  lyDo: LyDoXuatKho
  ghiChu?: string
  chiTiet: Array<{
    maVT: string
    soLuong: number
    donGia: number
    ghiChu?: string
  }>
}
