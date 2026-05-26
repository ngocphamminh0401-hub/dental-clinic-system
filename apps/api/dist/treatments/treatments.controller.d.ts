import { TreatmentsService } from './treatments.service';
import { CreateTreatmentRecordDto } from './dto/create-treatment-record.dto';
export declare class TreatmentsController {
    private readonly svc;
    constructor(svc: TreatmentsService);
    create(dto: CreateTreatmentRecordDto): Promise<({
        chiTietDieuTris: {
            maPK: string;
            trangThai: import("@prisma/client").$Enums.TrangThaiChiTietDieuTri;
            ghiChu: string | null;
            soLuong: number;
            donGia: import("@prisma/client/runtime/library").Decimal;
            maThuThuat: string;
            maCTDT: string;
            viTriRang: string | null;
            thanhTien: import("@prisma/client/runtime/library").Decimal;
        }[];
        donThuocs: ({
            chiTietDonThuocs: {
                soLuong: number;
                donGia: import("@prisma/client/runtime/library").Decimal;
                donViTinh: string;
                maThuoc: string;
                cachDung: string | null;
                soNgayDung: number | null;
                maDT: string;
                maCTDThuoc: string;
            }[];
        } & {
            maPK: string;
            loiDan: string | null;
            ngayHetHan: Date | null;
            maDT: string;
            ngayKe: Date;
        })[];
        hinhAnhXQuangs: {
            maPK: string;
            moTa: string | null;
            maAnh: string;
            loaiAnh: import("@prisma/client").$Enums.LoaiAnhXQuang;
            duongDan: string;
            ngayChup: Date;
        }[];
    } & {
        maPK: string;
        maNV: string;
        maBN: string;
        maLH: string | null;
        ngayKham: Date;
        trieuChung: string | null;
        chuanDoan: string | null;
        viTriRangDieuTri: string | null;
        keHoachDieuTri: string | null;
        luuY: string | null;
        ngayTaiKham: Date | null;
        ngayTao: Date;
    }) | null>;
    upload(file: {
        filename: string;
        size: number;
        mimetype: string;
    }): {
        url: string;
        filename: string;
        size: number;
        mimeType: string;
    };
}
