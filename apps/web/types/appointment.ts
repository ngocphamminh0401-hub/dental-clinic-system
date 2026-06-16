export type TrangThaiLichHen = 'CHO_KHAM' | 'DANG_KHAM' | 'HOAN_TAT' | 'VANG_MAT'

export interface AppointmentItem {
  maLH: string
  maBN: string
  maNV: string
  ngayGio: string
  loaiDichVu: string | null
  trieuChung: string | null
  ghiChu: string | null
  thoiGianDuKien: number
  trangThai: TrangThaiLichHen
  benhNhan?: { maBN: string; hoTen: string; soDienThoai: string | null; diaChi: string | null }
  nhanVien?: { maNV: string; hoTen: string; chucVu: string }
}

export interface DoctorItem {
  maNV: string
  hoTen: string
  chucVu: string
  soDienThoai: string | null
  email: string | null
}

export interface AppointmentFormValues {
  maBN: string
  maNV: string
  ngayGio: string
  loaiDichVu?: string
  trieuChung?: string
  ghiChu?: string
  thoiGianDuKien: number
  trangThai: TrangThaiLichHen
}
