import { PrismaService } from '../prisma/prisma.service';
import { AppointmentQueue } from './appointments.queue';
import { CreateAppointmentDto } from './dto/create-appointment.dto';
import { UpdateAppointmentDto } from './dto/update-appointment.dto';
import { QueryAppointmentDto } from './dto/query-appointment.dto';
export declare class AppointmentsService {
    private readonly prisma;
    private readonly queue;
    constructor(prisma: PrismaService, queue: AppointmentQueue);
    create(dto: CreateAppointmentDto): Promise<{
        nhanVien: {
            maNV: string;
            hoTen: string;
            chucVu: string;
        };
        benhNhan: {
            maBN: string;
            hoTen: string;
            soDienThoai: string | null;
        };
    } & {
        maNV: string;
        trangThai: import("@prisma/client").$Enums.TrangThaiLichHen;
        ghiChu: string | null;
        maBN: string;
        maLH: string;
        trieuChung: string | null;
        ngayTao: Date;
        ngayGio: Date;
        loaiDichVu: string | null;
        thoiGianDuKien: number;
        lyDoHuy: string | null;
        nguonDatLich: import("@prisma/client").$Enums.NguonDatLich | null;
    }>;
    findAll(query: QueryAppointmentDto): Promise<({
        nhanVien: {
            maNV: string;
            hoTen: string;
            chucVu: string;
        };
        benhNhan: {
            maBN: string;
            hoTen: string;
            soDienThoai: string | null;
        };
    } & {
        maNV: string;
        trangThai: import("@prisma/client").$Enums.TrangThaiLichHen;
        ghiChu: string | null;
        maBN: string;
        maLH: string;
        trieuChung: string | null;
        ngayTao: Date;
        ngayGio: Date;
        loaiDichVu: string | null;
        thoiGianDuKien: number;
        lyDoHuy: string | null;
        nguonDatLich: import("@prisma/client").$Enums.NguonDatLich | null;
    })[]>;
    findOne(maLH: string): Promise<{
        nhanVien: {
            maNV: string;
            hoTen: string;
            chucVu: string;
        };
        benhNhan: {
            maBN: string;
            hoTen: string;
            soDienThoai: string | null;
        };
    } & {
        maNV: string;
        trangThai: import("@prisma/client").$Enums.TrangThaiLichHen;
        ghiChu: string | null;
        maBN: string;
        maLH: string;
        trieuChung: string | null;
        ngayTao: Date;
        ngayGio: Date;
        loaiDichVu: string | null;
        thoiGianDuKien: number;
        lyDoHuy: string | null;
        nguonDatLich: import("@prisma/client").$Enums.NguonDatLich | null;
    }>;
    update(maLH: string, dto: UpdateAppointmentDto): Promise<{
        nhanVien: {
            maNV: string;
            hoTen: string;
            chucVu: string;
        };
        benhNhan: {
            maBN: string;
            hoTen: string;
            soDienThoai: string | null;
        };
    } & {
        maNV: string;
        trangThai: import("@prisma/client").$Enums.TrangThaiLichHen;
        ghiChu: string | null;
        maBN: string;
        maLH: string;
        trieuChung: string | null;
        ngayTao: Date;
        ngayGio: Date;
        loaiDichVu: string | null;
        thoiGianDuKien: number;
        lyDoHuy: string | null;
        nguonDatLich: import("@prisma/client").$Enums.NguonDatLich | null;
    }>;
    remove(maLH: string): Promise<{
        maLH: string;
    }>;
    listDoctors(): Promise<{
        maNV: string;
        hoTen: string;
        chucVu: string;
        soDienThoai: string | null;
        email: string | null;
    }[]>;
    checkConflict(maNV: string, ngayGio: Date, thoiGianDuKien: number, excludeMaLH?: string): Promise<void>;
    private baseIncludes;
}
