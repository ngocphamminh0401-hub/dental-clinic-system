import { CreateIssueDto } from './dto/create-issue.dto';
import { CreateReceiptDto } from './dto/create-receipt.dto';
import { QuerySupplyDto } from './dto/query-supply.dto';
import { InventoryService } from './inventory.service';
export declare class InventoryController {
    private readonly svc;
    constructor(svc: InventoryService);
    getStats(): Promise<{
        tongGiaTri: number;
        soMatHangSapHet: number;
        soHangCanDate: number;
    }>;
    getLowStock(): Promise<import("./inventory.service").LowStockRow[]>;
    getExpiring(days?: string): Promise<import("./inventory.service").ExpiringRow[]>;
    listSupplies(query: QuerySupplyDto): Promise<{
        total: number;
        page: number;
        limit: number;
        items: {
            giaNhap: number;
            isLowStock: boolean;
            danhMucVatTieu: {
                tenNhom: string;
            } | null;
            nhaCungCap: {
                tenNCC: string;
            } | null;
            maVT: string;
            maNhom: string | null;
            maNCC: string | null;
            tenVT: string;
            donViTinh: string;
            tonKho: number;
            tonToiThieu: number;
            viTriLuu: string | null;
            hanSuDung: Date | null;
        }[];
    }>;
    listSuppliers(): Promise<{
        maNCC: string;
        tenNCC: string;
        loai: import("@prisma/client").$Enums.LoaiNhaCungCap;
    }[]>;
    listReceipts(page?: string, limit?: string): Promise<{
        total: number;
        page: number;
        limit: number;
        items: {
            tongGiaTri: number;
            _count: {
                chiTietNhapKhos: number;
            };
            nhanVien: {
                hoTen: string;
            };
            nhaCungCap: {
                tenNCC: string;
            } | null;
            maNV: string;
            ghiChu: string | null;
            maNCC: string | null;
            ngayNhap: Date;
            soHoaDon: string | null;
            maNK: string;
        }[];
    }>;
    getReceipt(maNK: string): Promise<{
        tongGiaTri: number;
        chiTietNhapKhos: {
            donGia: number;
            thanhTien: number;
            vatTieu: {
                tenVT: string;
                donViTinh: string;
            };
            maVT: string;
            soLuong: number;
            hanSuDung: Date | null;
            maNK: string;
            maCTNK: string;
        }[];
        nhanVien: {
            hoTen: string;
        };
        nhaCungCap: {
            tenNCC: string;
        } | null;
        maNV: string;
        ghiChu: string | null;
        maNCC: string | null;
        ngayNhap: Date;
        soHoaDon: string | null;
        maNK: string;
    }>;
    createReceipt(dto: CreateReceiptDto): Promise<({
        nhaCungCap: {
            tenNCC: string;
        } | null;
        chiTietNhapKhos: ({
            vatTieu: {
                tenVT: string;
                donViTinh: string;
            };
        } & {
            maVT: string;
            soLuong: number;
            donGia: import("@prisma/client/runtime/library").Decimal;
            hanSuDung: Date | null;
            thanhTien: import("@prisma/client/runtime/library").Decimal;
            maNK: string;
            maCTNK: string;
        })[];
    } & {
        maNV: string;
        ghiChu: string | null;
        maNCC: string | null;
        ngayNhap: Date;
        soHoaDon: string | null;
        maNK: string;
        tongGiaTri: import("@prisma/client/runtime/library").Decimal;
    }) | null>;
    listIssues(page?: string, limit?: string): Promise<{
        total: number;
        page: number;
        limit: number;
        items: ({
            _count: {
                chiTietXuatKhos: number;
            };
            nhanVien: {
                hoTen: string;
            };
        } & {
            maPK: string | null;
            maNV: string;
            ghiChu: string | null;
            maXK: string;
            ngayXuat: Date;
            lyDo: import("@prisma/client").$Enums.LyDoXuatKho;
        })[];
    }>;
    getIssue(maXK: string): Promise<{
        chiTietXuatKhos: {
            donGia: number;
            vatTieu: {
                tenVT: string;
                donViTinh: string;
            };
            ghiChu: string | null;
            maCTXK: string;
            maXK: string;
            maVT: string;
            soLuong: number;
        }[];
        nhanVien: {
            hoTen: string;
        };
        maPK: string | null;
        maNV: string;
        ghiChu: string | null;
        maXK: string;
        ngayXuat: Date;
        lyDo: import("@prisma/client").$Enums.LyDoXuatKho;
    }>;
    createIssue(dto: CreateIssueDto): Promise<({
        chiTietXuatKhos: ({
            vatTieu: {
                tenVT: string;
                donViTinh: string;
            };
        } & {
            ghiChu: string | null;
            maCTXK: string;
            maXK: string;
            maVT: string;
            soLuong: number;
            donGia: import("@prisma/client/runtime/library").Decimal;
        })[];
    } & {
        maPK: string | null;
        maNV: string;
        ghiChu: string | null;
        maXK: string;
        ngayXuat: Date;
        lyDo: import("@prisma/client").$Enums.LyDoXuatKho;
    }) | null>;
}
