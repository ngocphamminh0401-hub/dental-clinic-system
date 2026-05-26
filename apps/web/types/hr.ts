export type CaLamViec = 'SANG' | 'CHIEU' | 'TOI' | 'FULL_DAY'
export type TrangThaiLich = 'DaNhan' | 'XinNghi' | 'VangMat'
export type TrangThaiChamCong = 'HopLe' | 'DiMuon' | 'VeSom'
export type LoaiPhep = 'PhepNam' | 'PhepBenh' | 'KhongLuong'
export type TrangThaiDuyetPhep = 'ChoDuyet' | 'DaDuyet' | 'TuChoi'

export interface EmployeeItem {
  maNV: string
  hoTen: string
  chucVu: string
  soDienThoai?: string | null
  email?: string | null
  diaChi?: string | null
  ngayVaoLam?: string | null
  luongCoBan: number
  phanTramHoaHong: number
  taiKhoan?: { maTK: string; vaiTro: string; trangThai: number } | null
}

export interface EmployeeListResult {
  items: EmployeeItem[]
  total: number
}

export interface ScheduleItem {
  maLich: string
  maNV: string
  ngayLamViec: string
  caLamViec: CaLamViec
  trangThai: TrangThaiLich
  ghiChu?: string | null
  nhanVien?: { hoTen: string; chucVu: string } | null
}

export interface AttendanceItem {
  maCC: string
  maNV: string
  ngayChamCong: string
  gioVao?: string | null
  gioRa?: string | null
  trangThai: TrangThaiChamCong
  ghiChu?: string | null
  nhanVien?: { hoTen: string } | null
}

export interface AttendanceListResult {
  items: AttendanceItem[]
  total: number
}

export interface LeaveItem {
  maNP: string
  maNV: string
  loaiPhep: LoaiPhep
  tuNgay: string
  denNgay: string
  lyDo?: string | null
  trangThaiDuyet: TrangThaiDuyetPhep
  ngayNop: string
  nguoiDuyet?: string | null
  nhanVien?: { hoTen: string; chucVu: string } | null
}

export interface LeaveListResult {
  items: LeaveItem[]
  total: number
}

export interface PerformanceData {
  maNV: string
  hoTen: string
  chucVu: string
  soPhieuKham: number
  tongDoanhThu: number
  phanTramHoaHong: number
  hoaHong: number
  soLanDiMuon: number
  soLanVeSom: number
  khauTru: number
  luongCoBan: number
  luongDuKien: number
}

export interface BulkSchedulePayload {
  schedules: { maNV: string; ngayLamViec: string; caLamViec: CaLamViec; ghiChu?: string }[]
}
