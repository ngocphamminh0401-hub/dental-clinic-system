import { PrismaService } from '../prisma/prisma.service';
import { UpdateEmployeeDto } from './dto/update-employee.dto';
import { BulkCreateScheduleDto } from './dto/bulk-create-schedule.dto';
import { QueryScheduleDto } from './dto/query-schedule.dto';
import { CreateLeaveDto } from './dto/create-leave.dto';
import { ApproveLeaveDto } from './dto/approve-leave.dto';
import { CreateAttendanceDto } from './dto/create-attendance.dto';
import { TrangThaiDuyetPhep } from '@prisma/client';
export declare class HrService {
    private prisma;
    constructor(prisma: PrismaService);
    listEmployees(params?: {
        q?: string;
        page?: number;
        limit?: number;
    }): Promise<{
        items: {
            luongCoBan: number;
            phanTramHoaHong: number;
            taiKhoan: {
                trangThai: number;
                maTK: string;
                vaiTro: import("@prisma/client").$Enums.VaiTro;
            };
            maNV: string;
            maTK: string;
            hoTen: string;
            chucVu: string;
            soDienThoai: string | null;
            email: string | null;
            diaChi: string | null;
            ngayVaoLam: Date | null;
            ngayCapNhat: Date | null;
        }[];
        total: number;
    }>;
    getEmployee(maNV: string): Promise<{
        luongCoBan: number;
        phanTramHoaHong: number;
        taiKhoan: {
            trangThai: number;
            maTK: string;
            vaiTro: import("@prisma/client").$Enums.VaiTro;
        };
        ngayPheps: {
            maNV: string;
            lyDo: string | null;
            tuNgay: Date;
            denNgay: Date;
            loaiPhep: import("@prisma/client").$Enums.LoaiPhep;
            trangThaiDuyet: import("@prisma/client").$Enums.TrangThaiDuyetPhep;
            ngayNop: Date;
            maNP: string;
            nguoiDuyet: string | null;
        }[];
        maNV: string;
        maTK: string;
        hoTen: string;
        chucVu: string;
        soDienThoai: string | null;
        email: string | null;
        diaChi: string | null;
        ngayVaoLam: Date | null;
        ngayCapNhat: Date | null;
    }>;
    updateEmployee(maNV: string, dto: UpdateEmployeeDto): Promise<{
        luongCoBan: number;
        phanTramHoaHong: number;
        maNV: string;
        maTK: string;
        hoTen: string;
        chucVu: string;
        soDienThoai: string | null;
        email: string | null;
        diaChi: string | null;
        ngayVaoLam: Date | null;
        ngayCapNhat: Date | null;
    }>;
    getSchedules(dto: QueryScheduleDto): Promise<({
        nhanVien: {
            hoTen: string;
            chucVu: string;
        };
    } & {
        maNV: string;
        trangThai: import("@prisma/client").$Enums.TrangThaiLich;
        ghiChu: string | null;
        ngayLamViec: Date;
        caLamViec: import("@prisma/client").$Enums.CaLamViec;
        maLich: string;
    })[]>;
    bulkCreateSchedules(dto: BulkCreateScheduleDto): Promise<{
        maNV: string;
        trangThai: import("@prisma/client").$Enums.TrangThaiLich;
        ghiChu: string | null;
        ngayLamViec: Date;
        caLamViec: import("@prisma/client").$Enums.CaLamViec;
        maLich: string;
    }[]>;
    deleteSchedule(maLich: string): Promise<{
        maNV: string;
        trangThai: import("@prisma/client").$Enums.TrangThaiLich;
        ghiChu: string | null;
        ngayLamViec: Date;
        caLamViec: import("@prisma/client").$Enums.CaLamViec;
        maLich: string;
    }>;
    listAttendance(params?: {
        maNV?: string;
        thang?: number;
        nam?: number;
        page?: number;
    }): Promise<{
        items: ({
            nhanVien: {
                hoTen: string;
            };
        } & {
            maNV: string;
            trangThai: import("@prisma/client").$Enums.TrangThaiChamCong;
            ghiChu: string | null;
            ngayChamCong: Date;
            gioVao: Date | null;
            gioRa: Date | null;
            maCC: string;
        })[];
        total: number;
    }>;
    createAttendance(dto: CreateAttendanceDto): Promise<{
        nhanVien: {
            hoTen: string;
        };
    } & {
        maNV: string;
        trangThai: import("@prisma/client").$Enums.TrangThaiChamCong;
        ghiChu: string | null;
        ngayChamCong: Date;
        gioVao: Date | null;
        gioRa: Date | null;
        maCC: string;
    }>;
    listLeaves(params?: {
        maNV?: string;
        trangThaiDuyet?: TrangThaiDuyetPhep;
        page?: number;
    }): Promise<{
        items: ({
            nhanVien: {
                hoTen: string;
                chucVu: string;
            };
        } & {
            maNV: string;
            lyDo: string | null;
            tuNgay: Date;
            denNgay: Date;
            loaiPhep: import("@prisma/client").$Enums.LoaiPhep;
            trangThaiDuyet: import("@prisma/client").$Enums.TrangThaiDuyetPhep;
            ngayNop: Date;
            maNP: string;
            nguoiDuyet: string | null;
        })[];
        total: number;
    }>;
    createLeave(dto: CreateLeaveDto): Promise<{
        nhanVien: {
            hoTen: string;
        };
    } & {
        maNV: string;
        lyDo: string | null;
        tuNgay: Date;
        denNgay: Date;
        loaiPhep: import("@prisma/client").$Enums.LoaiPhep;
        trangThaiDuyet: import("@prisma/client").$Enums.TrangThaiDuyetPhep;
        ngayNop: Date;
        maNP: string;
        nguoiDuyet: string | null;
    }>;
    approveLeave(maNP: string, dto: ApproveLeaveDto, approverMaNV?: string): Promise<{
        nhanVien: {
            hoTen: string;
        };
    } & {
        maNV: string;
        lyDo: string | null;
        tuNgay: Date;
        denNgay: Date;
        loaiPhep: import("@prisma/client").$Enums.LoaiPhep;
        trangThaiDuyet: import("@prisma/client").$Enums.TrangThaiDuyetPhep;
        ngayNop: Date;
        maNP: string;
        nguoiDuyet: string | null;
    }>;
    getPerformance(maNV: string, thang: number, nam: number): Promise<{
        maNV: string;
        hoTen: string;
        chucVu: string;
        soPhieuKham: number;
        tongDoanhThu: number;
        phanTramHoaHong: number;
        hoaHong: number;
        soLanDiMuon: number;
        soLanVeSom: number;
        khauTru: number;
        luongCoBan: number;
        luongDuKien: number;
    }>;
    getPayrollPreview(thang: number, nam: number): Promise<{
        maNV: string;
        hoTen: string;
        chucVu: string;
        soPhieuKham: number;
        tongDoanhThu: number;
        phanTramHoaHong: number;
        hoaHong: number;
        soLanDiMuon: number;
        soLanVeSom: number;
        khauTru: number;
        luongCoBan: number;
        luongDuKien: number;
    }[]>;
}
