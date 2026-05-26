import { PrismaService } from '../prisma/prisma.service';
import { AuthService } from '../auth/auth.service';
import { CreateAccountDto } from './dto/create-account.dto';
import { UpdateAccountDto } from './dto/update-account.dto';
import { UpdatePermissionsDto } from './dto/update-permissions.dto';
import { CreateServiceDto } from './dto/create-service.dto';
import { UpdateServiceDto } from './dto/update-service.dto';
import { QueryLogDto } from './dto/query-log.dto';
export declare class AdminService {
    private prisma;
    private authService;
    constructor(prisma: PrismaService, authService: AuthService);
    listAccounts(): Promise<{
        maTK: string;
        tenDangNhap: string;
        vaiTro: import("@prisma/client").$Enums.VaiTro;
        trangThai: number;
        ngayTao: Date;
        nhanVien: {
            maNV: string;
            hoTen: string;
            chucVu: string;
            soDienThoai: string | null;
            email: string | null;
        } | null;
    }[]>;
    createAccount(dto: CreateAccountDto): Promise<{
        maTK: string;
        tenDangNhap: string;
        vaiTro: import("@prisma/client").$Enums.VaiTro;
        nhanVien: {
            maNV: string;
            maTK: string;
            hoTen: string;
            chucVu: string;
            soDienThoai: string | null;
            email: string | null;
            diaChi: string | null;
            ngayVaoLam: Date | null;
            luongCoBan: import("@prisma/client/runtime/library").Decimal | null;
            phanTramHoaHong: import("@prisma/client/runtime/library").Decimal | null;
            ngayCapNhat: Date | null;
        };
    }>;
    updateAccount(maTK: string, dto: UpdateAccountDto): Promise<{
        maTK: string;
        tenDangNhap: string;
        vaiTro: import("@prisma/client").$Enums.VaiTro;
        trangThai: number;
    }>;
    getPermissions(maTK: string): Promise<{
        tenChucNang: string;
        quyenXem: boolean;
        quyenThem: boolean;
        quyenSua: boolean;
        quyenXoa: boolean;
    }[]>;
    updatePermissions(maTK: string, dto: UpdatePermissionsDto): Promise<{
        tenChucNang: string;
        quyenXem: boolean;
        quyenThem: boolean;
        quyenSua: boolean;
        quyenXoa: boolean;
    }[]>;
    listServices(params?: {
        q?: string;
        nhom?: string;
        page?: number;
        limit?: number;
    }): Promise<{
        items: {
            giaDichVu: number;
            trangThai: number;
            moTa: string | null;
            maThuThuat: string;
            tenThuThuat: string;
            nhom: string | null;
            thoiGianThucHien: number | null;
        }[];
        total: number;
    }>;
    createService(dto: CreateServiceDto): Promise<{
        giaDichVu: number;
        trangThai: number;
        moTa: string | null;
        maThuThuat: string;
        tenThuThuat: string;
        nhom: string | null;
        thoiGianThucHien: number | null;
    }>;
    updateService(maThuThuat: string, dto: UpdateServiceDto): Promise<{
        giaDichVu: number;
        trangThai: number;
        moTa: string | null;
        maThuThuat: string;
        tenThuThuat: string;
        nhom: string | null;
        thoiGianThucHien: number | null;
    }>;
    getLogs(dto: QueryLogDto): Promise<{
        items: ({
            taiKhoan: {
                nhanVien: {
                    hoTen: string;
                } | null;
                tenDangNhap: string;
            } | null;
        } & {
            maTK: string | null;
            action: string;
            entity: string;
            id: string;
            details: import("@prisma/client/runtime/library").JsonValue | null;
            timestamp: Date;
            ipAddress: string | null;
        })[];
        total: number;
    }>;
}
