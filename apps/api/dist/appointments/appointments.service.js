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
exports.AppointmentsService = void 0;
const common_1 = require("@nestjs/common");
const client_1 = require("@prisma/client");
const crypto_1 = require("crypto");
const prisma_service_1 = require("../prisma/prisma.service");
const appointments_queue_1 = require("./appointments.queue");
let AppointmentsService = class AppointmentsService {
    constructor(prisma, queue) {
        this.prisma = prisma;
        this.queue = queue;
    }
    async create(dto) {
        const maLH = `LH${(0, crypto_1.randomBytes)(4).toString('hex').toUpperCase()}`;
        const ngayGio = new Date(dto.ngayGio);
        await this.checkConflict(dto.maNV, ngayGio, dto.thoiGianDuKien);
        const appointment = await this.prisma.lichHen.create({
            data: {
                maLH,
                maBN: dto.maBN,
                maNV: dto.maNV,
                ngayGio,
                loaiDichVu: dto.loaiDichVu,
                trieuChung: dto.trieuChung,
                ghiChu: dto.ghiChu,
                thoiGianDuKien: dto.thoiGianDuKien,
                trangThai: dto.trangThai,
            },
            include: this.baseIncludes(),
        });
        await this.queue.addReminderJob(appointment);
        return appointment;
    }
    async findAll(query) {
        const where = {};
        if (query.start || query.end) {
            where.ngayGio = {};
            if (query.start)
                where.ngayGio.gte = new Date(query.start);
            if (query.end)
                where.ngayGio.lte = new Date(query.end);
        }
        return this.prisma.lichHen.findMany({
            where,
            orderBy: { ngayGio: 'asc' },
            include: this.baseIncludes(),
        });
    }
    async findOne(maLH) {
        const appointment = await this.prisma.lichHen.findUnique({
            where: { maLH },
            include: this.baseIncludes(),
        });
        if (!appointment)
            throw new common_1.NotFoundException(`Khong tim thay lich hen: ${maLH}`);
        return appointment;
    }
    async update(maLH, dto) {
        const current = await this.prisma.lichHen.findUnique({ where: { maLH } });
        if (!current)
            throw new common_1.NotFoundException(`Khong tim thay lich hen: ${maLH}`);
        const maNV = dto.maNV ?? current.maNV;
        const ngayGio = dto.ngayGio ? new Date(dto.ngayGio) : current.ngayGio;
        const thoiGianDuKien = dto.thoiGianDuKien ?? current.thoiGianDuKien;
        if (dto.maNV || dto.ngayGio || dto.thoiGianDuKien) {
            await this.checkConflict(maNV, ngayGio, thoiGianDuKien, maLH);
        }
        const updated = await this.prisma.lichHen.update({
            where: { maLH },
            data: {
                ...dto,
                ngayGio: dto.ngayGio ? new Date(dto.ngayGio) : undefined,
            },
            include: this.baseIncludes(),
        });
        if (dto.ngayGio) {
            await this.queue.addReminderJob(updated);
        }
        if (dto.trangThai === client_1.TrangThaiLichHen.HOAN_TAT && current.trangThai !== client_1.TrangThaiLichHen.HOAN_TAT) {
            await this.queue.addFollowUpJob(updated);
        }
        return updated;
    }
    async remove(maLH) {
        await this.findOne(maLH);
        await this.prisma.lichHen.delete({ where: { maLH } });
        return { maLH };
    }
    async listDoctors() {
        return this.prisma.nhanVien.findMany({
            orderBy: { hoTen: 'asc' },
            select: {
                maNV: true,
                hoTen: true,
                chucVu: true,
                soDienThoai: true,
                email: true,
            },
        });
    }
    async checkConflict(maNV, ngayGio, thoiGianDuKien, excludeMaLH) {
        const newStart = ngayGio;
        const newEnd = new Date(ngayGio.getTime() + thoiGianDuKien * 60 * 1000);
        const rows = await this.prisma.$queryRaw(client_1.Prisma.sql `
        SELECT "maLH"
        FROM "LichHen"
        WHERE "maNV" = ${maNV}
          AND "trangThai" <> ${client_1.TrangThaiLichHen.VANG_MAT}
          AND "ngayGio" < ${newEnd}
          AND ("ngayGio" + ("thoiGianDuKien" * INTERVAL '1 minute')) > ${newStart}
          ${excludeMaLH ? client_1.Prisma.sql `AND "maLH" <> ${excludeMaLH}` : client_1.Prisma.empty}
        LIMIT 1
      `);
        if (rows.length > 0) {
            throw new common_1.ConflictException('Bac si da co lich hen trung gio');
        }
    }
    baseIncludes() {
        return {
            benhNhan: { select: { maBN: true, hoTen: true, soDienThoai: true } },
            nhanVien: { select: { maNV: true, hoTen: true, chucVu: true } },
        };
    }
};
exports.AppointmentsService = AppointmentsService;
exports.AppointmentsService = AppointmentsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        appointments_queue_1.AppointmentQueue])
], AppointmentsService);
//# sourceMappingURL=appointments.service.js.map