import { TrangThaiChamCong } from '@prisma/client';
export declare class CreateAttendanceDto {
    maNV: string;
    ngayChamCong: string;
    gioVao?: string;
    gioRa?: string;
    trangThai?: TrangThaiChamCong;
    ghiChu?: string;
}
