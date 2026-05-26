import { HrService } from './hr.service';
import { UpdateEmployeeDto } from './dto/update-employee.dto';
import { BulkCreateScheduleDto } from './dto/bulk-create-schedule.dto';
import { QueryScheduleDto } from './dto/query-schedule.dto';
import { CreateLeaveDto } from './dto/create-leave.dto';
import { ApproveLeaveDto } from './dto/approve-leave.dto';
import { CreateAttendanceDto } from './dto/create-attendance.dto';
export declare class HrController {
    private hrService;
    constructor(hrService: HrService);
    listEmployees(q?: string, page?: string, limit?: string): Promise<{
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
    getPerformance(maNV: string, thang?: string, nam?: string): Promise<{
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
    getPayrollPreview(thang?: string, nam?: string): Promise<{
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
    listAttendance(maNV?: string, thang?: string, nam?: string, page?: string): Promise<{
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
    listLeaves(maNV?: string, trangThaiDuyet?: string, page?: string): Promise<{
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
    approveLeave(maNP: string, dto: ApproveLeaveDto): Promise<{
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
}
