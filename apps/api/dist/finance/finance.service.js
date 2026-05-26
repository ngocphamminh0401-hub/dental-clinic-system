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
exports.FinanceService = void 0;
const common_1 = require("@nestjs/common");
const client_1 = require("@prisma/client");
const crypto_1 = require("crypto");
const prisma_service_1 = require("../prisma/prisma.service");
const DEFAULT_CAT = 'DICHVU';
const DEFAULT_CAT_NAME = 'Dịch vụ điều trị';
let FinanceService = class FinanceService {
    constructor(prisma) {
        this.prisma = prisma;
    }
    async generateDraftInvoice(maPK) {
        const pk = await this.prisma.phieuKham.findUnique({
            where: { maPK },
            include: {
                benhNhan: { select: { maBN: true, hoTen: true, soDienThoai: true } },
                nhanVien: { select: { maNV: true, hoTen: true, chucVu: true } },
                chiTietDieuTris: {
                    include: { thuThuat: { select: { tenThuThuat: true } } },
                },
                donThuocs: {
                    include: {
                        chiTietDonThuocs: {
                            include: {
                                danhMucThuoc: { select: { tenThuoc: true, donViTinh: true } },
                            },
                        },
                    },
                },
                thanhToans: { take: 1, select: { maTT: true } },
            },
        });
        if (!pk)
            throw new common_1.NotFoundException(`Phiếu khám ${maPK} không tồn tại`);
        const chiTietDichVu = pk.chiTietDieuTris.map((ct) => ({
            ten: ct.thuThuat.tenThuThuat,
            viTriRang: ct.viTriRang ?? undefined,
            soLuong: ct.soLuong,
            donGia: Number(ct.donGia),
            thanhTien: Number(ct.thanhTien),
        }));
        const chiTietThuoc = pk.donThuocs.flatMap((dt) => dt.chiTietDonThuocs.map((ct) => ({
            ten: ct.danhMucThuoc.tenThuoc,
            donViTinh: ct.donViTinh || ct.danhMucThuoc.donViTinh,
            soLuong: ct.soLuong,
            donGia: Number(ct.donGia),
            thanhTien: ct.soLuong * Number(ct.donGia),
        })));
        const tongTienDichVu = chiTietDichVu.reduce((s, c) => s + c.thanhTien, 0);
        const tongTienThuoc = chiTietThuoc.reduce((s, c) => s + c.thanhTien, 0);
        return {
            maPK,
            benhNhan: pk.benhNhan,
            nhanVien: pk.nhanVien,
            ngayKham: pk.ngayKham,
            chiTietDichVu,
            chiTietThuoc,
            tongTienDichVu,
            tongTienThuoc,
            tongTien: tongTienDichVu + tongTienThuoc,
            daCoHoaDon: pk.thanhToans.length > 0,
            maTT: pk.thanhToans[0]?.maTT ?? null,
        };
    }
    async listInvoices(params) {
        const { page = 1, limit = 20, trangThai, tuNgay, denNgay } = params;
        const skip = (page - 1) * limit;
        const where = {
            ...(trangThai ? { trangThai } : {}),
            ...((tuNgay || denNgay)
                ? {
                    ngayThanhToan: {
                        ...(tuNgay ? { gte: new Date(tuNgay) } : {}),
                        ...(denNgay ? { lte: new Date(denNgay) } : {}),
                    },
                }
                : {}),
        };
        const [total, items] = await Promise.all([
            this.prisma.thanhToan.count({ where }),
            this.prisma.thanhToan.findMany({
                where,
                skip,
                take: limit,
                orderBy: { ngayThanhToan: 'desc' },
                include: {
                    phieuKham: {
                        include: {
                            benhNhan: { select: { maBN: true, hoTen: true, soDienThoai: true } },
                        },
                    },
                    nhanVien: { select: { hoTen: true } },
                    congNo: true,
                },
            }),
        ]);
        return {
            total,
            page,
            limit,
            items: items.map((tt) => this.serializeThanhToan(tt)),
        };
    }
    async getInvoice(maTT) {
        const tt = await this.prisma.thanhToan.findUnique({
            where: { maTT },
            include: {
                phieuKham: {
                    include: {
                        benhNhan: { select: { maBN: true, hoTen: true, soDienThoai: true } },
                    },
                },
                nhanVien: { select: { hoTen: true, chucVu: true } },
                congNo: true,
                khoanThus: {
                    orderBy: { ngay: 'desc' },
                    include: { nhanVien: { select: { hoTen: true } } },
                },
            },
        });
        if (!tt)
            throw new common_1.NotFoundException(`Hóa đơn ${maTT} không tồn tại`);
        return this.serializeThanhToan(tt);
    }
    async createInvoice(dto) {
        const existing = await this.prisma.thanhToan.findFirst({
            where: { maPK: dto.maPK },
            select: { maTT: true },
        });
        if (existing) {
            throw new common_1.BadRequestException(`Phiếu khám ${dto.maPK} đã có hóa đơn ${existing.maTT}`);
        }
        return this.prisma.$transaction(async (tx) => {
            await tx.danhMucKhoanThu.upsert({
                where: { maKhoanThu: DEFAULT_CAT },
                create: { maKhoanThu: DEFAULT_CAT, tenKhoanThu: DEFAULT_CAT_NAME },
                update: {},
            });
            const tongTien = dto.tongTienDichVu + dto.tongTienThuoc;
            const giamGia = dto.giamGia ?? 0;
            const thanhTienThuc = tongTien - giamGia;
            const soTienThu = dto.soTienThu;
            const conLai = thanhTienThuc - soTienThu;
            const trangThai = conLai <= 0
                ? client_1.TrangThaiThanhToan.DaThanhToan
                : soTienThu > 0
                    ? client_1.TrangThaiThanhToan.No
                    : client_1.TrangThaiThanhToan.ChuaThanhToan;
            const maTT = this.genId('TT');
            await tx.thanhToan.create({
                data: {
                    maTT,
                    maPK: dto.maPK,
                    maNV: dto.maNV,
                    tongTienDichVu: dto.tongTienDichVu,
                    tongTienThuoc: dto.tongTienThuoc,
                    tongTien,
                    giamGia,
                    lyDoGiamGia: dto.lyDoGiamGia,
                    thanhTienThuc,
                    daThanhToan: soTienThu,
                    conLai: Math.max(0, conLai),
                    phuongThuc: dto.phuongThuc,
                    trangThai,
                    ghiChu: dto.ghiChu,
                },
            });
            if (soTienThu > 0) {
                await tx.khoanThu.create({
                    data: {
                        maKhoanThu: DEFAULT_CAT,
                        maTT,
                        maNV: dto.maNV,
                        soTien: soTienThu,
                        phuongThuc: dto.phuongThuc,
                        ngay: new Date(),
                        ghiChu: dto.ghiChu,
                    },
                });
            }
            if (conLai > 0) {
                await tx.congNo.create({
                    data: {
                        maCN: this.genId('CN'),
                        maTT,
                        soTienNo: conLai,
                        ngayPhatSinh: new Date(),
                        ngayHen: dto.ngayHenTra ? new Date(dto.ngayHenTra) : null,
                        trangThai: client_1.TrangThaiCongNo.ChuaThu,
                    },
                });
            }
            return tx.thanhToan.findUnique({
                where: { maTT },
                include: { congNo: true, khoanThus: true },
            });
        });
    }
    async collectPayment(maTT, dto) {
        const tt = await this.prisma.thanhToan.findUnique({
            where: { maTT },
            include: { congNo: true },
        });
        if (!tt)
            throw new common_1.NotFoundException(`Hóa đơn ${maTT} không tồn tại`);
        if (tt.trangThai === client_1.TrangThaiThanhToan.DaThanhToan) {
            throw new common_1.BadRequestException('Hóa đơn đã được thanh toán đầy đủ');
        }
        return this.prisma.$transaction(async (tx) => {
            await tx.danhMucKhoanThu.upsert({
                where: { maKhoanThu: DEFAULT_CAT },
                create: { maKhoanThu: DEFAULT_CAT, tenKhoanThu: DEFAULT_CAT_NAME },
                update: {},
            });
            const newDaThanhToan = Number(tt.daThanhToan) + dto.soTien;
            const newConLai = Math.max(0, Number(tt.thanhTienThuc) - newDaThanhToan);
            const newTrangThai = newConLai <= 0 ? client_1.TrangThaiThanhToan.DaThanhToan : client_1.TrangThaiThanhToan.No;
            await tx.khoanThu.create({
                data: {
                    maKhoanThu: DEFAULT_CAT,
                    maTT,
                    maNV: dto.maNV,
                    soTien: dto.soTien,
                    phuongThuc: dto.phuongThuc,
                    ngay: new Date(),
                    ghiChu: dto.ghiChu,
                },
            });
            await tx.thanhToan.update({
                where: { maTT },
                data: {
                    daThanhToan: newDaThanhToan,
                    conLai: newConLai,
                    trangThai: newTrangThai,
                },
            });
            if (tt.congNo) {
                await tx.congNo.update({
                    where: { maCN: tt.congNo.maCN },
                    data: newConLai <= 0
                        ? { soTienNo: 0, ngayThu: new Date(), trangThai: client_1.TrangThaiCongNo.DaThu }
                        : { soTienNo: newConLai },
                });
            }
            return tx.thanhToan.findUnique({
                where: { maTT },
                include: {
                    congNo: true,
                    khoanThus: { orderBy: { ngay: 'desc' } },
                },
            });
        });
    }
    async listDebts(params) {
        const { page = 1, limit = 20, trangThai } = params;
        const skip = (page - 1) * limit;
        const where = trangThai
            ? { trangThai }
            : { trangThai: { not: client_1.TrangThaiCongNo.DaThu } };
        const [total, items] = await Promise.all([
            this.prisma.congNo.count({ where }),
            this.prisma.congNo.findMany({
                where,
                skip,
                take: limit,
                orderBy: { ngayPhatSinh: 'desc' },
                include: {
                    thanhToan: {
                        include: {
                            phieuKham: {
                                include: {
                                    benhNhan: { select: { maBN: true, hoTen: true, soDienThoai: true } },
                                },
                            },
                            nhanVien: { select: { hoTen: true } },
                        },
                    },
                },
            }),
        ]);
        return {
            total,
            page,
            limit,
            items: items.map((cn) => ({
                ...cn,
                soTienNo: Number(cn.soTienNo),
                thanhToan: cn.thanhToan ? this.serializeThanhToan(cn.thanhToan) : null,
            })),
        };
    }
    async getRevenueReport(dto) {
        const dateFilter = {};
        if (dto.tuNgay)
            dateFilter.gte = new Date(dto.tuNgay);
        if (dto.denNgay)
            dateFilter.lte = new Date(dto.denNgay);
        const hasDates = Object.keys(dateFilter).length > 0;
        const baseWhere = {
            trangThai: { not: client_1.TrangThaiThanhToan.ChuaThanhToan },
            ...(hasDates ? { ngayThanhToan: dateFilter } : {}),
        };
        const [agg, byPhuongThucRaw, byNhanVienRaw, invoices] = await Promise.all([
            this.prisma.thanhToan.aggregate({
                where: baseWhere,
                _sum: { thanhTienThuc: true, daThanhToan: true, conLai: true },
                _count: { maTT: true },
            }),
            this.prisma.khoanThu.groupBy({
                by: ['phuongThuc'],
                where: hasDates ? { ngay: dateFilter } : {},
                _sum: { soTien: true },
                orderBy: { _sum: { soTien: 'desc' } },
            }),
            this.prisma.thanhToan.groupBy({
                by: ['maNV'],
                where: baseWhere,
                _sum: { daThanhToan: true },
                orderBy: { _sum: { daThanhToan: 'desc' } },
            }),
            this.prisma.thanhToan.findMany({
                where: baseWhere,
                select: { ngayThanhToan: true, daThanhToan: true },
                orderBy: { ngayThanhToan: 'asc' },
            }),
        ]);
        const maNVs = byNhanVienRaw.map((b) => b.maNV);
        const nvList = await this.prisma.nhanVien.findMany({
            where: { maNV: { in: maNVs } },
            select: { maNV: true, hoTen: true },
        });
        const nvMap = new Map(nvList.map((n) => [n.maNV, n.hoTen]));
        const periodMap = new Map();
        for (const inv of invoices) {
            const d = new Date(inv.ngayThanhToan);
            const key = dto.theo === 'thang'
                ? `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
                : d.toISOString().split('T')[0];
            periodMap.set(key, (periodMap.get(key) ?? 0) + Number(inv.daThanhToan));
        }
        return {
            tongHoaDon: agg._count.maTT,
            tongDoanhThu: Number(agg._sum.daThanhToan ?? 0),
            tongThanhTienThuc: Number(agg._sum.thanhTienThuc ?? 0),
            tongConNo: Number(agg._sum.conLai ?? 0),
            byPeriod: [...periodMap.entries()]
                .map(([period, doanhThu]) => ({ period, doanhThu }))
                .sort((a, b) => a.period.localeCompare(b.period)),
            byPhuongThuc: byPhuongThucRaw.map((b) => ({
                phuongThuc: b.phuongThuc,
                soTien: Number(b._sum.soTien ?? 0),
            })),
            byNhanVien: byNhanVienRaw.map((b) => ({
                maNV: b.maNV,
                hoTen: nvMap.get(b.maNV) ?? b.maNV,
                soTien: Number(b._sum.daThanhToan ?? 0),
            })),
        };
    }
    genId(prefix) {
        return `${prefix}${(0, crypto_1.randomBytes)(4).toString('hex').toUpperCase()}`;
    }
    serializeThanhToan(tt) {
        return {
            ...tt,
            tongTienDichVu: Number(tt.tongTienDichVu),
            tongTienThuoc: Number(tt.tongTienThuoc),
            tongTien: Number(tt.tongTien),
            giamGia: Number(tt.giamGia),
            thanhTienThuc: Number(tt.thanhTienThuc),
            daThanhToan: Number(tt.daThanhToan),
            conLai: Number(tt.conLai),
            congNo: tt.congNo
                ? { ...tt.congNo, soTienNo: Number(tt.congNo.soTienNo) }
                : null,
            khoanThus: (tt.khoanThus ?? []).map((kt) => ({
                ...kt,
                soTien: Number(kt.soTien),
            })),
        };
    }
};
exports.FinanceService = FinanceService;
exports.FinanceService = FinanceService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], FinanceService);
//# sourceMappingURL=finance.service.js.map