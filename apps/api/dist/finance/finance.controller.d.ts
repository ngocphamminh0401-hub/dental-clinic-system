import { TrangThaiCongNo, TrangThaiThanhToan } from '@prisma/client';
import { CollectDebtDto } from './dto/collect-debt.dto';
import { ProcessPaymentDto } from './dto/process-payment.dto';
import { QueryRevenueDto } from './dto/query-revenue.dto';
import { FinanceService } from './finance.service';
export declare class FinanceController {
    private readonly svc;
    constructor(svc: FinanceService);
    generateDraft(maPK: string): Promise<{
        maPK: string;
        benhNhan: {
            maBN: string;
            hoTen: string;
            soDienThoai: string | null;
        };
        nhanVien: {
            maNV: string;
            hoTen: string;
            chucVu: string;
        };
        ngayKham: Date;
        chiTietDichVu: {
            ten: string;
            viTriRang: string | undefined;
            soLuong: number;
            donGia: number;
            thanhTien: number;
        }[];
        chiTietThuoc: {
            ten: string;
            donViTinh: string;
            soLuong: number;
            donGia: number;
            thanhTien: number;
        }[];
        tongTienDichVu: number;
        tongTienThuoc: number;
        tongTien: number;
        daCoHoaDon: boolean;
        maTT: string;
    }>;
    listInvoices(page?: string, limit?: string, trangThai?: TrangThaiThanhToan, tuNgay?: string, denNgay?: string): Promise<{
        total: number;
        page: number;
        limit: number;
        items: any[];
    }>;
    getInvoice(maTT: string): Promise<any>;
    createInvoice(dto: ProcessPaymentDto): Promise<({
        khoanThus: {
            maTT: string | null;
            maNV: string;
            phuongThuc: import("@prisma/client").$Enums.PhuongThucThanhToan;
            ghiChu: string | null;
            soTien: import("@prisma/client/runtime/library").Decimal;
            ngay: Date;
            maKT: number;
            maKhoanThu: string;
        }[];
        congNo: {
            maTT: string;
            trangThai: import("@prisma/client").$Enums.TrangThaiCongNo;
            ghiChu: string | null;
            maCN: string;
            soTienNo: import("@prisma/client/runtime/library").Decimal;
            ngayPhatSinh: Date;
            ngayHen: Date | null;
            ngayThu: Date | null;
        } | null;
    } & {
        maTT: string;
        maPK: string;
        maNV: string;
        tongTienDichVu: import("@prisma/client/runtime/library").Decimal;
        tongTienThuoc: import("@prisma/client/runtime/library").Decimal;
        tongTien: import("@prisma/client/runtime/library").Decimal;
        giamGia: import("@prisma/client/runtime/library").Decimal;
        lyDoGiamGia: string | null;
        thanhTienThuc: import("@prisma/client/runtime/library").Decimal;
        daThanhToan: import("@prisma/client/runtime/library").Decimal;
        conLai: import("@prisma/client/runtime/library").Decimal;
        phuongThuc: import("@prisma/client").$Enums.PhuongThucThanhToan;
        ngayThanhToan: Date;
        trangThai: import("@prisma/client").$Enums.TrangThaiThanhToan;
        ghiChu: string | null;
    }) | null>;
    collectPayment(maTT: string, dto: CollectDebtDto): Promise<({
        khoanThus: {
            maTT: string | null;
            maNV: string;
            phuongThuc: import("@prisma/client").$Enums.PhuongThucThanhToan;
            ghiChu: string | null;
            soTien: import("@prisma/client/runtime/library").Decimal;
            ngay: Date;
            maKT: number;
            maKhoanThu: string;
        }[];
        congNo: {
            maTT: string;
            trangThai: import("@prisma/client").$Enums.TrangThaiCongNo;
            ghiChu: string | null;
            maCN: string;
            soTienNo: import("@prisma/client/runtime/library").Decimal;
            ngayPhatSinh: Date;
            ngayHen: Date | null;
            ngayThu: Date | null;
        } | null;
    } & {
        maTT: string;
        maPK: string;
        maNV: string;
        tongTienDichVu: import("@prisma/client/runtime/library").Decimal;
        tongTienThuoc: import("@prisma/client/runtime/library").Decimal;
        tongTien: import("@prisma/client/runtime/library").Decimal;
        giamGia: import("@prisma/client/runtime/library").Decimal;
        lyDoGiamGia: string | null;
        thanhTienThuc: import("@prisma/client/runtime/library").Decimal;
        daThanhToan: import("@prisma/client/runtime/library").Decimal;
        conLai: import("@prisma/client/runtime/library").Decimal;
        phuongThuc: import("@prisma/client").$Enums.PhuongThucThanhToan;
        ngayThanhToan: Date;
        trangThai: import("@prisma/client").$Enums.TrangThaiThanhToan;
        ghiChu: string | null;
    }) | null>;
    listDebts(trangThai?: TrangThaiCongNo, page?: string, limit?: string): Promise<{
        total: number;
        page: number;
        limit: number;
        items: {
            soTienNo: number;
            thanhToan: any;
            maTT: string;
            trangThai: import("@prisma/client").$Enums.TrangThaiCongNo;
            ghiChu: string | null;
            maCN: string;
            ngayPhatSinh: Date;
            ngayHen: Date | null;
            ngayThu: Date | null;
        }[];
    }>;
    getRevenueReport(query: QueryRevenueDto): Promise<{
        tongHoaDon: number;
        tongDoanhThu: number;
        tongThanhTienThuc: number;
        tongConNo: number;
        byPeriod: {
            period: string;
            doanhThu: number;
        }[];
        byPhuongThuc: {
            phuongThuc: string;
            soTien: number;
        }[];
        byNhanVien: {
            maNV: string;
            hoTen: string;
            soTien: number;
        }[];
    }>;
}
