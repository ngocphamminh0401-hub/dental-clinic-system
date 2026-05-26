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
exports.PatientsService = void 0;
const common_1 = require("@nestjs/common");
const client_1 = require("@prisma/client");
const crypto_1 = require("crypto");
const prisma_service_1 = require("../prisma/prisma.service");
let PatientsService = class PatientsService {
    constructor(prisma) {
        this.prisma = prisma;
    }
    async create(dto) {
        const maBN = `BN${(0, crypto_1.randomBytes)(4).toString('hex').toUpperCase()}`;
        return this.prisma.benhNhan.create({
            data: {
                maBN,
                hoTen: dto.hoTen,
                gioiTinh: dto.gioiTinh,
                ngaySinh: dto.ngaySinh ? new Date(dto.ngaySinh) : null,
                diaChi: dto.diaChi,
                soDienThoai: dto.soDienThoai,
                email: dto.email,
                ngheNghiep: dto.ngheNghiep,
                nguoiLienHe: dto.nguoiLienHe,
                sdtNguoiLienHe: dto.sdtNguoiLienHe,
                maTK: dto.maTK,
            },
        });
    }
    async search(query) {
        const { q, hoTen, soDienThoai, maBN, page = 1, limit = 20 } = query;
        const skip = (page - 1) * limit;
        const where = {};
        if (q) {
            where.OR = [
                { hoTen: { contains: q } },
                { soDienThoai: { contains: q } },
                { maBN: { contains: q } },
            ];
        }
        else {
            if (hoTen)
                where.hoTen = { contains: hoTen };
            if (soDienThoai)
                where.soDienThoai = { contains: soDienThoai };
            if (maBN)
                where.maBN = { contains: maBN };
        }
        const [total, data] = await this.prisma.$transaction([
            this.prisma.benhNhan.count({ where }),
            this.prisma.benhNhan.findMany({
                where,
                skip,
                take: limit,
                orderBy: { ngayTao: 'desc' },
                include: {
                    tienSuBenhs: { select: { diUng: true } },
                    _count: { select: { phieuKhams: true } },
                },
            }),
        ]);
        return {
            data,
            total,
            page,
            limit,
            totalPages: Math.ceil(total / limit),
        };
    }
    async findOne(maBN) {
        const patient = await this.prisma.benhNhan.findUnique({
            where: { maBN },
            include: {
                tienSuBenhs: {
                    orderBy: { ngayGhi: 'desc' },
                },
                phieuKhams: {
                    orderBy: { ngayKham: 'desc' },
                    include: {
                        nhanVien: { select: { hoTen: true, chucVu: true } },
                        chiTietDieuTris: {
                            include: {
                                thuThuat: { select: { tenThuThuat: true } },
                            },
                        },
                    },
                },
            },
        });
        if (!patient) {
            throw new common_1.NotFoundException(`Không tìm thấy bệnh nhân: ${maBN}`);
        }
        return patient;
    }
    async getDentalChart(maBN) {
        await this.findOne(maBN);
        const teeth = [
            '18', '17', '16', '15', '14', '13', '12', '11',
            '21', '22', '23', '24', '25', '26', '27', '28',
            '38', '37', '36', '35', '34', '33', '32', '31',
            '41', '42', '43', '44', '45', '46', '47', '48',
        ];
        const records = await this.prisma.hoSoRang.findMany({
            where: { maBN },
            select: {
                viTriRang: true,
                tinhTrang: true,
                moTaChiTiet: true,
                ghiChu: true,
            },
        });
        const map = new Map(records.map((r) => [r.viTriRang, r]));
        return teeth.map((code) => {
            const data = map.get(code);
            return {
                viTriRang: code,
                tinhTrang: data?.tinhTrang ?? client_1.TinhTrangRang.BinhThuong,
                moTaChiTiet: data?.moTaChiTiet ?? null,
                ghiChu: data?.ghiChu ?? null,
            };
        });
    }
    async update(maBN, dto) {
        await this.findOne(maBN);
        return this.prisma.benhNhan.update({
            where: { maBN },
            data: {
                ...dto,
                ngaySinh: dto.ngaySinh ? new Date(dto.ngaySinh) : undefined,
            },
        });
    }
    async checkAllergy(dto) {
        const { maBN, tenThuocs } = dto;
        const records = await this.prisma.tienSuBenh.findMany({
            where: { maBN },
            select: { diUng: true },
        });
        const allergyText = records
            .map((r) => r.diUng ?? '')
            .join(',')
            .toLowerCase();
        if (!allergyText.trim()) {
            return { hasAllergy: false, matched: [] };
        }
        const allergyTokens = allergyText
            .split(/[,;/\n]+/)
            .map((s) => s.trim())
            .filter(Boolean);
        const matched = tenThuocs.filter((thuoc) => {
            const thuocLower = thuoc.toLowerCase().trim();
            return allergyTokens.some((token) => token.includes(thuocLower) || thuocLower.includes(token));
        });
        return { hasAllergy: matched.length > 0, matched };
    }
};
exports.PatientsService = PatientsService;
exports.PatientsService = PatientsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], PatientsService);
//# sourceMappingURL=patients.service.js.map