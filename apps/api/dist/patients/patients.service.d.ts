import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreatePatientDto } from './dto/create-patient.dto';
import { UpdatePatientDto } from './dto/update-patient.dto';
import { QueryPatientDto } from './dto/query-patient.dto';
import { CheckAllergyDto } from './dto/check-allergy.dto';
export declare class PatientsService {
    private readonly prisma;
    constructor(prisma: PrismaService);
    create(dto: CreatePatientDto): Promise<{
        maBN: string;
        ngayTao: Date;
        maTK: string | null;
        hoTen: string;
        soDienThoai: string | null;
        email: string | null;
        diaChi: string | null;
        ngayCapNhat: Date | null;
        ngaySinh: Date | null;
        gioiTinh: import("@prisma/client").$Enums.GioiTinh;
        ngheNghiep: string | null;
        nguoiLienHe: string | null;
        sdtNguoiLienHe: string | null;
    }>;
    search(query: QueryPatientDto): Promise<{
        data: ({
            _count: {
                phieuKhams: number;
            };
            tienSuBenhs: {
                diUng: string | null;
            }[];
        } & {
            maBN: string;
            ngayTao: Date;
            maTK: string | null;
            hoTen: string;
            soDienThoai: string | null;
            email: string | null;
            diaChi: string | null;
            ngayCapNhat: Date | null;
            ngaySinh: Date | null;
            gioiTinh: import("@prisma/client").$Enums.GioiTinh;
            ngheNghiep: string | null;
            nguoiLienHe: string | null;
            sdtNguoiLienHe: string | null;
        })[];
        total: number;
        page: number;
        limit: number;
        totalPages: number;
    }>;
    findOne(maBN: string): Promise<{
        phieuKhams: ({
            nhanVien: {
                hoTen: string;
                chucVu: string;
            };
            chiTietDieuTris: ({
                thuThuat: {
                    tenThuThuat: string;
                };
            } & {
                maPK: string;
                trangThai: import("@prisma/client").$Enums.TrangThaiChiTietDieuTri;
                ghiChu: string | null;
                soLuong: number;
                donGia: Prisma.Decimal;
                maThuThuat: string;
                maCTDT: string;
                viTriRang: string | null;
                thanhTien: Prisma.Decimal;
            })[];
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
        })[];
        tienSuBenhs: {
            maBN: string;
            maTS: string;
            loaiBenh: string | null;
            moTa: string | null;
            diUng: string | null;
            dangDieuTri: string | null;
            thuocDangDung: string | null;
            ngayGhi: Date;
            nguoiGhi: string | null;
        }[];
    } & {
        maBN: string;
        ngayTao: Date;
        maTK: string | null;
        hoTen: string;
        soDienThoai: string | null;
        email: string | null;
        diaChi: string | null;
        ngayCapNhat: Date | null;
        ngaySinh: Date | null;
        gioiTinh: import("@prisma/client").$Enums.GioiTinh;
        ngheNghiep: string | null;
        nguoiLienHe: string | null;
        sdtNguoiLienHe: string | null;
    }>;
    getDentalChart(maBN: string): Promise<{
        viTriRang: string;
        tinhTrang: import("@prisma/client").$Enums.TinhTrangRang;
        moTaChiTiet: string | null;
        ghiChu: string | null;
    }[]>;
    update(maBN: string, dto: UpdatePatientDto): Promise<{
        maBN: string;
        ngayTao: Date;
        maTK: string | null;
        hoTen: string;
        soDienThoai: string | null;
        email: string | null;
        diaChi: string | null;
        ngayCapNhat: Date | null;
        ngaySinh: Date | null;
        gioiTinh: import("@prisma/client").$Enums.GioiTinh;
        ngheNghiep: string | null;
        nguoiLienHe: string | null;
        sdtNguoiLienHe: string | null;
    }>;
    checkAllergy(dto: CheckAllergyDto): Promise<{
        hasAllergy: boolean;
        matched: string[];
    }>;
}
