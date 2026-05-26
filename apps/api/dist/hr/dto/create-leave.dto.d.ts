import { LoaiPhep } from '@prisma/client';
export declare class CreateLeaveDto {
    maNV: string;
    loaiPhep: LoaiPhep;
    tuNgay: string;
    denNgay: string;
    lyDo?: string;
}
