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
exports.TreatmentsService = void 0;
const common_1 = require("@nestjs/common");
const client_1 = require("@prisma/client");
const crypto_1 = require("crypto");
const prisma_service_1 = require("../prisma/prisma.service");
let TreatmentsService = class TreatmentsService {
    constructor(prisma) {
        this.prisma = prisma;
    }
    async createTreatmentRecord(dto) {
        return this.prisma.$transaction(async (tx) => {
            const maPK = this.generateId('PK');
            const phieuKham = await tx.phieuKham.create({
                data: {
                    maPK,
                    maBN: dto.phieuKham.maBN,
                    maNV: dto.phieuKham.maNV,
                    ngayKham: new Date(dto.phieuKham.ngayKham),
                    trieuChung: dto.phieuKham.trieuChung,
                    chuanDoan: dto.phieuKham.chuanDoan,
                    keHoachDieuTri: dto.phieuKham.keHoachDieuTri,
                    luuY: dto.phieuKham.luuY,
                    ngayTaiKham: dto.phieuKham.ngayTaiKham ? new Date(dto.phieuKham.ngayTaiKham) : null,
                },
            });
            if (dto.chiTietDieuTri.length > 0) {
                await tx.chiTietDieuTri.createMany({
                    data: dto.chiTietDieuTri.map((item) => ({
                        maCTDT: this.generateId('CTDT'),
                        maPK,
                        maThuThuat: item.maThuThuat,
                        viTriRang: item.viTriRang,
                        soLuong: item.soLuong,
                        donGia: item.donGia,
                        thanhTien: item.thanhTien ?? item.soLuong * item.donGia,
                        trangThai: item.trangThai ?? client_1.TrangThaiChiTietDieuTri.ChuaThucHien,
                        ghiChu: item.ghiChu,
                    })),
                });
            }
            for (const update of dto.hoSoRangUpdates) {
                const existing = await tx.hoSoRang.findFirst({
                    where: {
                        maBN: dto.phieuKham.maBN,
                        viTriRang: update.viTriRang,
                    },
                });
                if (existing) {
                    await tx.hoSoRang.update({
                        where: { maHSR: existing.maHSR },
                        data: {
                            tinhTrang: update.tinhTrang,
                            moTaChiTiet: update.moTaChiTiet,
                            ghiChu: update.ghiChu,
                            ngayCapNhat: new Date(),
                            maNV: dto.phieuKham.maNV,
                        },
                    });
                }
                else {
                    await tx.hoSoRang.create({
                        data: {
                            maHSR: this.generateId('HSR'),
                            maBN: dto.phieuKham.maBN,
                            viTriRang: update.viTriRang,
                            tinhTrang: update.tinhTrang,
                            moTaChiTiet: update.moTaChiTiet,
                            ghiChu: update.ghiChu,
                            ngayCapNhat: new Date(),
                            maNV: dto.phieuKham.maNV,
                        },
                    });
                }
            }
            if (dto.donThuoc && dto.donThuoc.chiTiet.length > 0) {
                const maDT = this.generateId('DT');
                await tx.donThuoc.create({
                    data: {
                        maDT,
                        maPK,
                        loiDan: dto.donThuoc.loiDan,
                        ngayHetHan: dto.donThuoc.ngayHetHan ? new Date(dto.donThuoc.ngayHetHan) : null,
                    },
                });
                await tx.chiTietDonThuoc.createMany({
                    data: dto.donThuoc.chiTiet.map((item) => ({
                        maCTDThuoc: this.generateId('CTD'),
                        maDT,
                        maThuoc: item.maThuoc,
                        soLuong: item.soLuong,
                        donViTinh: item.donViTinh,
                        cachDung: item.cachDung,
                        soNgayDung: item.soNgayDung,
                        donGia: item.donGia,
                    })),
                });
            }
            return tx.phieuKham.findUnique({
                where: { maPK },
                include: {
                    chiTietDieuTris: true,
                    donThuocs: { include: { chiTietDonThuocs: true } },
                    hinhAnhXQuangs: true,
                },
            });
        });
    }
    generateId(prefix) {
        return `${prefix}${(0, crypto_1.randomBytes)(4).toString('hex').toUpperCase()}`;
    }
};
exports.TreatmentsService = TreatmentsService;
exports.TreatmentsService = TreatmentsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], TreatmentsService);
//# sourceMappingURL=treatments.service.js.map