export type ToothStatus = 'BinhThuong' | 'Sau' | 'Tram' | 'Mat' | 'BocSu' | 'Khac'

export interface DentalChartTooth {
  viTriRang: string
  tinhTrang: ToothStatus
  moTaChiTiet: string | null
  ghiChu: string | null
}

export interface TreatmentDetailItem {
  maThuThuat: string
  viTriRang?: string
  soLuong: number
  donGia: number
  thanhTien?: number
  trangThai?: 'ChuaThucHien' | 'DaThucHien' | 'HuyBo'
  ghiChu?: string
}

export interface ToothUpdateItem {
  viTriRang: string
  tinhTrang: ToothStatus
  moTaChiTiet?: string
  ghiChu?: string
}

export interface PrescriptionItem {
  maThuoc: string
  soLuong: number
  donViTinh: string
  cachDung?: string
  soNgayDung?: number
  donGia: number
}

export interface TreatmentRecordPayload {
  phieuKham: {
    maBN: string
    maNV: string
    ngayKham: string
    trieuChung?: string
    chuanDoan?: string
    keHoachDieuTri?: string
    luuY?: string
    ngayTaiKham?: string
  }
  chiTietDieuTri: TreatmentDetailItem[]
  hoSoRangUpdates: ToothUpdateItem[]
  donThuoc?: {
    loiDan?: string
    ngayHetHan?: string
    chiTiet: PrescriptionItem[]
  }
}

export interface UploadResult {
  url: string
  filename: string
  size: number
  mimeType: string
}
