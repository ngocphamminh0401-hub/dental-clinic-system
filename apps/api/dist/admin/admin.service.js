"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AdminService = void 0;
const common_1 = require("@nestjs/common");
const crypto_1 = require("crypto");
const prisma_service_1 = require("../prisma/prisma.service");
const auth_service_1 = require("../auth/auth.service");
const CHUC_NANGS = [
    'BenhNhan', 'LichHen', 'PhieuKham', 'HoaDon',
    'CongNo', 'DoanhThu', 'Kho', 'DanhMuc', 'NhanVien', 'BaoCao',
];
let AdminService = class AdminService {
    constructor(prisma, authService) {
        this.prisma = prisma;
        this.authService = authService;
    }
    async listAccounts() {
        const accounts = await this.prisma.taiKhoan.findMany({
            include: { nhanVien: true },
            orderBy: { ngayTao: 'desc' },
        });
        return accounts.map((a) => ({
            maTK: a.maTK,
            tenDangNhap: a.tenDangNhap,
            vaiTro: a.vaiTro,
            trangThai: a.trangThai,
            ngayTao: a.ngayTao,
            nhanVien: a.nhanVien
                ? {
                    maNV: a.nhanVien.maNV,
                    hoTen: a.nhanVien.hoTen,
                    chucVu: a.nhanVien.chucVu,
                    soDienThoai: a.nhanVien.soDienThoai,
                    email: a.nhanVien.email,
                }
                : null,
        }));
    }
    async createAccount(dto) {
        const existing = await this.prisma.taiKhoan.findUnique({
            where: { tenDangNhap: dto.tenDangNhap },
        });
        if (existing)
            throw new common_1.ConflictException('Tên đăng nhập đã tồn tại');
        const maTK = `TK${(0, crypto_1.randomBytes)(3).toString('hex').toUpperCase()}`;
        const maNV = `NV${(0, crypto_1.randomBytes)(3).toString('hex').toUpperCase()}`;
        const hashedPw = await this.authService.hashPassword(dto.matKhau);
        return this.prisma.$transaction(async (tx) => {
            const tk = await tx.taiKhoan.create({
                data: { maTK, tenDangNhap: dto.tenDangNhap, matKhau: hashedPw, vaiTro: dto.vaiTro },
            });
            const nv = await tx.nhanVien.create({
                data: { maNV, maTK: tk.maTK, hoTen: dto.hoTen, chucVu: dto.chucVu, soDienThoai: dto.soDienThoai, email: dto.email },
            });
            await tx.phanQuyen.createMany({
                data: CHUC_NANGS.map((tenChucNang) => ({
                    maTK: tk.maTK, tenChucNang, quyenXem: 0, quyenThem: 0, quyenSua: 0, quyenXoa: 0,
                })),
            });
            return { maTK: tk.maTK, tenDangNhap: tk.tenDangNhap, vaiTro: tk.vaiTro, nhanVien: nv };
        });
    }
    async updateAccount(maTK, dto) {
        const tk = await this.prisma.taiKhoan.findUnique({ where: { maTK } });
        if (!tk)
            throw new common_1.NotFoundException('Tài khoản không tồn tại');
        const tkData = {};
        if (dto.trangThai !== undefined)
            tkData.trangThai = dto.trangThai ? 1 : 0;
        if (dto.matKhau)
            tkData.matKhau = await this.authService.hashPassword(dto.matKhau);
        const nvData = {};
        if (dto.hoTen)
            nvData.hoTen = dto.hoTen;
        if (dto.chucVu)
            nvData.chucVu = dto.chucVu;
        if (dto.soDienThoai)
            nvData.soDienThoai = dto.soDienThoai;
        return this.prisma.$transaction(async (tx) => {
            const updated = await tx.taiKhoan.update({ where: { maTK }, data: tkData });
            if (Object.keys(nvData).length) {
                await tx.nhanVien.updateMany({ where: { maTK }, data: nvData });
            }
            return { maTK: updated.maTK, tenDangNhap: updated.tenDangNhap, vaiTro: updated.vaiTro, trangThai: updated.trangThai };
        });
    }
    async getPermissions(maTK) {
        const perms = await this.prisma.phanQuyen.findMany({ where: { maTK } });
        const permMap = new Map(perms.map((p) => [p.tenChucNang, p]));
        return CHUC_NANGS.map((cn) => {
            const p = permMap.get(cn);
            return {
                tenChucNang: cn,
                quyenXem: p ? Boolean(p.quyenXem) : false,
                quyenThem: p ? Boolean(p.quyenThem) : false,
                quyenSua: p ? Boolean(p.quyenSua) : false,
                quyenXoa: p ? Boolean(p.quyenXoa) : false,
            };
        });
    }
    async updatePermissions(maTK, dto) {
        const tk = await this.prisma.taiKhoan.findUnique({ where: { maTK } });
        if (!tk)
            throw new common_1.NotFoundException('Tài khoản không tồn tại');
        await this.prisma.$transaction(async (tx) => {
            await tx.phanQuyen.deleteMany({ where: { maTK } });
            await tx.phanQuyen.createMany({
                data: dto.permissions.map((p) => ({
                    maTK,
                    tenChucNang: p.tenChucNang,
                    quyenXem: p.quyenXem ? 1 : 0,
                    quyenThem: p.quyenThem ? 1 : 0,
                    quyenSua: p.quyenSua ? 1 : 0,
                    quyenXoa: p.quyenXoa ? 1 : 0,
                })),
            });
        });
        return this.getPermissions(maTK);
    }
    async listServices(params) {
        const { q, nhom, page = 1, limit = 50 } = params ?? {};
        const where = {
            ...(q ? { tenThuThuat: { contains: q, mode: 'insensitive' } } : {}),
            ...(nhom ? { nhom } : {}),
        };
        const [items, total] = await Promise.all([
            this.prisma.danhMucThuThuat.findMany({
                where,
                skip: (page - 1) * limit,
                take: limit,
                orderBy: [{ nhom: 'asc' }, { tenThuThuat: 'asc' }],
            }),
            this.prisma.danhMucThuThuat.count({ where }),
        ]);
        return { items: items.map((i) => ({ ...i, giaDichVu: Number(i.giaDichVu) })), total };
    }
    async createService(dto) {
        const maThuThuat = `TT${(0, crypto_1.randomBytes)(3).toString('hex').toUpperCase()}`;
        const item = await this.prisma.danhMucThuThuat.create({
            data: { maThuThuat, ...dto },
        });
        return { ...item, giaDichVu: Number(item.giaDichVu) };
    }
    async updateService(maThuThuat, dto) {
        const item = await this.prisma.danhMucThuThuat.update({
            where: { maThuThuat },
            data: dto,
        });
        return { ...item, giaDichVu: Number(item.giaDichVu) };
    }
    async getLogs(dto) {
        const { maTK, tuNgay, denNgay, action, entity, page = 1, limit = 30 } = dto;
        const where = {
            ...(maTK ? { maTK } : {}),
            ...(action ? { action } : {}),
            ...(entity ? { entity: { contains: entity, mode: 'insensitive' } } : {}),
            ...((tuNgay || denNgay)
                ? {
                    timestamp: {
                        ...(tuNgay ? { gte: new Date(tuNgay) } : {}),
                        ...(denNgay ? { lte: new Date(`${denNgay}T23:59:59`) } : {}),
                    },
                }
                : {}),
        };
        const [items, total] = await Promise.all([
            this.prisma.systemLog.findMany({
                where,
                include: {
                    taiKhoan: { select: { tenDangNhap: true, nhanVien: { select: { hoTen: true } } } },
                },
                skip: (page - 1) * limit,
                take: limit,
                orderBy: { timestamp: 'desc' },
            }),
            this.prisma.systemLog.count({ where }),
        ]);
        return { items, total };
    }
};
exports.AdminService = AdminService;
exports.AdminService = AdminService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        auth_service_1.AuthService])
], AdminService);
//# sourceMappingURL=admin.service.js.map