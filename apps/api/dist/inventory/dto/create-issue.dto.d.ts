import { LyDoXuatKho } from '@prisma/client';
export declare class ChiTietXuatDto {
    maVT: string;
    soLuong: number;
    donGia: number;
    ghiChu?: string;
}
export declare class CreateIssueDto {
    maNV: string;
    maPK?: string;
    ngayXuat?: string;
    lyDo: LyDoXuatKho;
    ghiChu?: string;
    chiTiet: ChiTietXuatDto[];
}
