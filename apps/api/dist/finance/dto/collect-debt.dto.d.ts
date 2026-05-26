import { PhuongThucThanhToan } from '@prisma/client';
export declare class CollectDebtDto {
    maNV: string;
    soTien: number;
    phuongThuc: PhuongThucThanhToan;
    ghiChu?: string;
}
