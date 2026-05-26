import { TrangThaiLichHen } from '@prisma/client';
export declare class CreateAppointmentDto {
    maBN: string;
    maNV: string;
    ngayGio: string;
    loaiDichVu?: string;
    trieuChung?: string;
    ghiChu?: string;
    thoiGianDuKien: number;
    trangThai: TrangThaiLichHen;
}
