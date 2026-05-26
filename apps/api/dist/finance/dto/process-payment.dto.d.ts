import { PhuongThucThanhToan } from '@prisma/client';
export declare class ProcessPaymentDto {
    maPK: string;
    maNV: string;
    tongTienDichVu: number;
    tongTienThuoc: number;
    giamGia?: number;
    lyDoGiamGia?: string;
    soTienThu: number;
    phuongThuc: PhuongThucThanhToan;
    ngayHenTra?: string;
    ghiChu?: string;
}
