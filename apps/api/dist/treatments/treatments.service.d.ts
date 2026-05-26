import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateTreatmentRecordDto } from './dto/create-treatment-record.dto';
export declare class TreatmentsService {
    private readonly prisma;
    constructor(prisma: PrismaService);
    createTreatmentRecord(dto: CreateTreatmentRecordDto): Promise<({
        chiTietDieuTris: {
            maPK: string;
            trangThai: import("@prisma/client").$Enums.TrangThaiChiTietDieuTri;
            ghiChu: string | null;
            soLuong: number;
            donGia: Prisma.Decimal;
            maThuThuat: string;
            maCTDT: string;
            viTriRang: string | null;
            thanhTien: Prisma.Decimal;
        }[];
        donThuocs: ({
            chiTietDonThuocs: {
                soLuong: number;
                donGia: Prisma.Decimal;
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
    private generateId;
}
