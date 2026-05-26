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
exports.InventoryService = void 0;
const common_1 = require("@nestjs/common");
const crypto_1 = require("crypto");
const prisma_service_1 = require("../prisma/prisma.service");
let InventoryService = class InventoryService {
    constructor(prisma) {
        this.prisma = prisma;
    }
    async getStats() {
        const [lowStock, expiring, valueResult] = await Promise.all([
            this.getLowStockAlerts(),
            this.getExpiringAlerts(30),
            this.prisma.$queryRaw `
        SELECT SUM("tonKho" * "giaNhap"::numeric) as total FROM "VatTieu"
      `,
        ]);
        return {
            tongGiaTri: Number(valueResult[0]?.total ?? 0),
            soMatHangSapHet: lowStock.length,
            soHangCanDate: expiring.length,
        };
    }
    async getLowStockAlerts() {
        const [supplies, medicines] = await Promise.all([
            this.prisma.$queryRaw `
        SELECT "maVT", "tenVT", "tonKho", "tonToiThieu", "donViTinh"
        FROM "VatTieu"
        WHERE "tonKho" <= "tonToiThieu"
        ORDER BY "tonKho" ASC
      `,
            this.prisma.$queryRaw `
        SELECT "maThuoc", "tenThuoc", "tonKho", "tonToiThieu", "donViTinh"
        FROM "DanhMucThuoc"
        WHERE "tonToiThieu" IS NOT NULL AND "tonKho" <= "tonToiThieu"
        ORDER BY "tonKho" ASC
      `,
        ]);
        const supplyRows = supplies.map((r) => ({
            id: r.maVT,
            ten: r.tenVT,
            loai: 'vatTieu',
            tonKho: Number(r.tonKho),
            tonToiThieu: Number(r.tonToiThieu),
            donViTinh: r.donViTinh,
        }));
        const medicineRows = medicines.map((r) => ({
            id: r.maThuoc,
            ten: r.tenThuoc,
            loai: 'thuoc',
            tonKho: Number(r.tonKho),
            tonToiThieu: Number(r.tonToiThieu),
            donViTinh: r.donViTinh,
        }));
        return [...supplyRows, ...medicineRows].sort((a, b) => a.tonKho - b.tonKho);
    }
    async getExpiringAlerts(days = 30) {
        const threshold = new Date();
        threshold.setDate(threshold.getDate() + days);
        const rows = await this.prisma.$queryRaw `
      SELECT
        vt."maVT",
        vt."tenVT",
        ct."soLuong",
        ct."hanSuDung"
      FROM "ChiTietNhapKho" ct
      JOIN "VatTieu" vt ON ct."maVT" = vt."maVT"
      WHERE ct."hanSuDung" IS NOT NULL
        AND ct."hanSuDung" <= ${threshold}
      ORDER BY ct."hanSuDung" ASC
    `;
        const now = new Date();
        return rows.map((r) => ({
            maVT: r.maVT,
            tenVT: r.tenVT,
            soLuong: Number(r.soLuong),
            hanSuDung: r.hanSuDung,
            trangThai: new Date(r.hanSuDung) < now ? 'expired' : 'expiring',
        }));
    }
    async listSupplies(dto) {
        const page = Math.max(1, Number(dto.page ?? 1));
        const limit = Math.min(100, Math.max(1, Number(dto.limit ?? 20)));
        const skip = (page - 1) * limit;
        const where = {
            ...(dto.q
                ? { tenVT: { contains: dto.q, mode: 'insensitive' } }
                : {}),
            ...(dto.maNhom ? { maNhom: dto.maNhom } : {}),
        };
        const orderBy = {
            [dto.sortBy ?? 'tenVT']: dto.sortDir ?? 'asc',
        };
        const [total, items] = await Promise.all([
            this.prisma.vatTieu.count({ where }),
            this.prisma.vatTieu.findMany({
                where,
                skip,
                take: limit,
                orderBy,
                include: {
                    danhMucVatTieu: { select: { tenNhom: true } },
                    nhaCungCap: { select: { tenNCC: true } },
                },
            }),
        ]);
        return {
            total,
            page,
            limit,
            items: items.map((v) => ({
                ...v,
                giaNhap: Number(v.giaNhap),
                isLowStock: v.tonKho <= v.tonToiThieu,
            })),
        };
    }
    async listSuppliers() {
        return this.prisma.nhaCungCap.findMany({
            where: { loai: { in: ['VatTu', 'CaHai'] } },
            select: { maNCC: true, tenNCC: true, loai: true },
            orderBy: { tenNCC: 'asc' },
        });
    }
    async listReceipts(params = {}) {
        const page = Math.max(1, params.page ?? 1);
        const limit = Math.min(50, params.limit ?? 20);
        const skip = (page - 1) * limit;
        const [total, items] = await Promise.all([
            this.prisma.phieuNhapKho.count(),
            this.prisma.phieuNhapKho.findMany({
                skip,
                take: limit,
                orderBy: { ngayNhap: 'desc' },
                include: {
                    nhanVien: { select: { hoTen: true } },
                    nhaCungCap: { select: { tenNCC: true } },
                    _count: { select: { chiTietNhapKhos: true } },
                },
            }),
        ]);
        return {
            total,
            page,
            limit,
            items: items.map((r) => ({ ...r, tongGiaTri: Number(r.tongGiaTri) })),
        };
    }
    async getReceipt(maNK) {
        const receipt = await this.prisma.phieuNhapKho.findUnique({
            where: { maNK },
            include: {
                nhanVien: { select: { hoTen: true } },
                nhaCungCap: { select: { tenNCC: true } },
                chiTietNhapKhos: {
                    include: { vatTieu: { select: { tenVT: true, donViTinh: true } } },
                },
            },
        });
        if (!receipt)
            throw new common_1.NotFoundException(`Phiếu nhập ${maNK} không tồn tại`);
        return {
            ...receipt,
            tongGiaTri: Number(receipt.tongGiaTri),
            chiTietNhapKhos: receipt.chiTietNhapKhos.map((ct) => ({
                ...ct,
                donGia: Number(ct.donGia),
                thanhTien: Number(ct.thanhTien),
            })),
        };
    }
    async createReceipt(dto) {
        if (!dto.chiTiet.length) {
            throw new common_1.BadRequestException('Phiếu nhập phải có ít nhất 1 mặt hàng');
        }
        const maVTs = [...new Set(dto.chiTiet.map((c) => c.maVT))];
        const existing = await this.prisma.vatTieu.findMany({
            where: { maVT: { in: maVTs } },
            select: { maVT: true },
        });
        const foundSet = new Set(existing.map((v) => v.maVT));
        const missing = maVTs.filter((m) => !foundSet.has(m));
        if (missing.length) {
            throw new common_1.NotFoundException(`Mã vật tư không tồn tại: ${missing.join(', ')}`);
        }
        return this.prisma.$transaction(async (tx) => {
            const maNK = this.genId('NK');
            const tongGiaTri = dto.chiTiet.reduce((s, c) => s + c.soLuong * c.donGia, 0);
            await tx.phieuNhapKho.create({
                data: {
                    maNK,
                    maNV: dto.maNV,
                    maNCC: dto.maNCC,
                    ngayNhap: dto.ngayNhap ? new Date(dto.ngayNhap) : new Date(),
                    soHoaDon: dto.soHoaDon,
                    tongGiaTri,
                    ghiChu: dto.ghiChu,
                },
            });
            for (const item of dto.chiTiet) {
                const thanhTien = item.soLuong * item.donGia;
                await tx.chiTietNhapKho.create({
                    data: {
                        maCTNK: this.genId('CTNK'),
                        maNK,
                        maVT: item.maVT,
                        soLuong: item.soLuong,
                        donGia: item.donGia,
                        thanhTien,
                        hanSuDung: item.hanSuDung ? new Date(item.hanSuDung) : null,
                    },
                });
                await tx.vatTieu.update({
                    where: { maVT: item.maVT },
                    data: { tonKho: { increment: item.soLuong } },
                });
            }
            return tx.phieuNhapKho.findUnique({
                where: { maNK },
                include: {
                    chiTietNhapKhos: {
                        include: { vatTieu: { select: { tenVT: true, donViTinh: true } } },
                    },
                    nhaCungCap: { select: { tenNCC: true } },
                },
            });
        });
    }
    async listIssues(params = {}) {
        const page = Math.max(1, params.page ?? 1);
        const limit = Math.min(50, params.limit ?? 20);
        const skip = (page - 1) * limit;
        const [total, items] = await Promise.all([
            this.prisma.phieuXuatKho.count(),
            this.prisma.phieuXuatKho.findMany({
                skip,
                take: limit,
                orderBy: { ngayXuat: 'desc' },
                include: {
                    nhanVien: { select: { hoTen: true } },
                    _count: { select: { chiTietXuatKhos: true } },
                },
            }),
        ]);
        return { total, page, limit, items };
    }
    async getIssue(maXK) {
        const issue = await this.prisma.phieuXuatKho.findUnique({
            where: { maXK },
            include: {
                nhanVien: { select: { hoTen: true } },
                chiTietXuatKhos: {
                    include: { vatTieu: { select: { tenVT: true, donViTinh: true } } },
                },
            },
        });
        if (!issue)
            throw new common_1.NotFoundException(`Phiếu xuất ${maXK} không tồn tại`);
        return {
            ...issue,
            chiTietXuatKhos: issue.chiTietXuatKhos.map((ct) => ({
                ...ct,
                donGia: Number(ct.donGia),
            })),
        };
    }
    async createIssue(dto) {
        if (!dto.chiTiet.length) {
            throw new common_1.BadRequestException('Phiếu xuất phải có ít nhất 1 mặt hàng');
        }
        return this.prisma.$transaction(async (tx) => {
            for (const item of dto.chiTiet) {
                const vt = await tx.vatTieu.findUnique({
                    where: { maVT: item.maVT },
                    select: { maVT: true, tenVT: true, tonKho: true },
                });
                if (!vt) {
                    throw new common_1.NotFoundException(`Mã vật tư không tồn tại: ${item.maVT}`);
                }
                if (vt.tonKho < item.soLuong) {
                    throw new common_1.BadRequestException(`Tồn kho không đủ: ${vt.tenVT} — tồn kho: ${vt.tonKho}, yêu cầu: ${item.soLuong}`);
                }
            }
            const maXK = this.genId('XK');
            await tx.phieuXuatKho.create({
                data: {
                    maXK,
                    maNV: dto.maNV,
                    maPK: dto.maPK,
                    ngayXuat: dto.ngayXuat ? new Date(dto.ngayXuat) : new Date(),
                    lyDo: dto.lyDo,
                    ghiChu: dto.ghiChu,
                },
            });
            for (const item of dto.chiTiet) {
                await tx.chiTietXuatKho.create({
                    data: {
                        maCTXK: this.genId('CTXK'),
                        maXK,
                        maVT: item.maVT,
                        soLuong: item.soLuong,
                        donGia: item.donGia,
                        ghiChu: item.ghiChu,
                    },
                });
                await tx.vatTieu.update({
                    where: { maVT: item.maVT },
                    data: { tonKho: { decrement: item.soLuong } },
                });
            }
            return tx.phieuXuatKho.findUnique({
                where: { maXK },
                include: {
                    chiTietXuatKhos: {
                        include: { vatTieu: { select: { tenVT: true, donViTinh: true } } },
                    },
                },
            });
        });
    }
    genId(prefix) {
        return `${prefix}${(0, crypto_1.randomBytes)(4).toString('hex').toUpperCase()}`;
    }
};
exports.InventoryService = InventoryService;
exports.InventoryService = InventoryService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], InventoryService);
//# sourceMappingURL=inventory.service.js.map