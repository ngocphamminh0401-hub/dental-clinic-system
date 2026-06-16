export type TrangThaiPhieuLabo =
  | 'DRAFT'
  | 'SENT'
  | 'PROCESSING'
  | 'RECEIVED'
  | 'COMPLETED'
  | 'CANCELLED'

export interface LabOrderItem {
  maPL: string
  maPK: string
  maNCC: string
  maNV: string
  loaiPhucHinh: string
  viTriRang: string[]
  chatLieu: string | null
  mauSac: string | null
  yeuCauKyThuat: string | null
  ngayGui: string
  ngayGiaoHen: string | null
  ngayNhanThuc: string | null
  chiPhiLabo: number
  trangThai: TrangThaiPhieuLabo
  ketQua: string | null
  maBaoHanh: string | null
  phieuKham: {
    maPK: string
    ngayKham: string
    benhNhan: { maBN: string; hoTen: string; soDienThoai: string | null }
  }
  nhaCungCap: { maNCC: string; tenNCC: string }
  nhanVien: { maNV: string; hoTen: string }
}

export interface LabOrderListResult {
  total: number
  page: number
  limit: number
  items: LabOrderItem[]
}

export interface CreateLabOrderPayload {
  maPK: string
  maNCC: string
  maNV: string
  loaiPhucHinh: string
  viTriRang?: string[]
  chatLieu?: string
  mauSac?: string
  yeuCauKyThuat?: string
  ngayGui: string
  ngayGiaoHen?: string
  chiPhiLabo: number
}

export interface UpdateLabOrderStatusPayload {
  trangThai: TrangThaiPhieuLabo
  ketQua?: string
  maBaoHanh?: string
  ngayNhanThuc?: string
}

export interface QueryLabOrderParams {
  trangThai?: TrangThaiPhieuLabo
  maNV?: string
  ngayGiaoHen?: string
  page?: number
  limit?: number
}

export const LAB_ORDER_STATUS_LABELS: Record<TrangThaiPhieuLabo, string> = {
  DRAFT: 'Đang nháp',
  SENT: 'Đã gửi xưởng',
  PROCESSING: 'Xưởng đang làm',
  RECEIVED: 'Đã nhận từ xưởng',
  COMPLETED: 'Hoàn thành',
  CANCELLED: 'Đã hủy',
}

export const LAB_ORDER_STATUS_COLORS: Record<TrangThaiPhieuLabo, string> = {
  DRAFT: 'bg-slate-100 text-slate-700 border-slate-200',
  SENT: 'bg-blue-50 text-blue-700 border-blue-200',
  PROCESSING: 'bg-amber-50 text-amber-700 border-amber-200',
  RECEIVED: 'bg-violet-50 text-violet-700 border-violet-200',
  COMPLETED: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  CANCELLED: 'bg-red-50 text-red-700 border-red-200',
}

export const LAB_ORDER_NEXT_STATUS: Record<TrangThaiPhieuLabo, TrangThaiPhieuLabo[]> = {
  DRAFT: ['SENT', 'CANCELLED'],
  SENT: ['PROCESSING', 'CANCELLED'],
  PROCESSING: ['RECEIVED', 'CANCELLED'],
  RECEIVED: ['COMPLETED', 'CANCELLED'],
  COMPLETED: [],
  CANCELLED: [],
}
