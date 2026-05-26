import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common'
import { randomBytes } from 'crypto'
import { PrismaService } from '../prisma/prisma.service'
import { UpdateEmployeeDto } from './dto/update-employee.dto'
import { BulkCreateScheduleDto } from './dto/bulk-create-schedule.dto'
import { QueryScheduleDto } from './dto/query-schedule.dto'
import { CreateLeaveDto } from './dto/create-leave.dto'
import { ApproveLeaveDto } from './dto/approve-leave.dto'
import { CreateAttendanceDto } from './dto/create-attendance.dto'
import { TrangThaiDuyetPhep, TrangThaiChamCong } from '@prisma/client'

// Deductions per violation (VND)
const LATE_DEDUCTION = 50_000
const EARLY_LEAVE_DEDUCTION = 25_000

@Injectable()
export class HrService {
  constructor(private prisma: PrismaService) {}

  // ─── Employees ────────────────────────────────────────────────────────────

  async listEmployees(params?: { q?: string; page?: number; limit?: number }) {
    const { q, page = 1, limit = 20 } = params ?? {}
    const where = q
      ? {
          OR: [
            { hoTen: { contains: q, mode: 'insensitive' as const } },
            { maNV: { contains: q, mode: 'insensitive' as const } },
            { chucVu: { contains: q, mode: 'insensitive' as const } },
          ],
        }
      : {}

    const [items, total] = await Promise.all([
      this.prisma.nhanVien.findMany({
        where,
        include: { taiKhoan: { select: { maTK: true, vaiTro: true, trangThai: true } } },
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { hoTen: 'asc' },
      }),
      this.prisma.nhanVien.count({ where }),
    ])

    return {
      items: items.map((nv) => ({
        ...nv,
        luongCoBan: Number(nv.luongCoBan ?? 0),
        phanTramHoaHong: Number(nv.phanTramHoaHong ?? 0),
      })),
      total,
    }
  }

  async getEmployee(maNV: string) {
    const nv = await this.prisma.nhanVien.findUnique({
      where: { maNV },
      include: {
        taiKhoan: { select: { maTK: true, vaiTro: true, trangThai: true } },
        ngayPheps: { orderBy: { ngayNop: 'desc' }, take: 10 },
      },
    })
    if (!nv) throw new NotFoundException('Nhân viên không tồn tại')
    return { ...nv, luongCoBan: Number(nv.luongCoBan ?? 0), phanTramHoaHong: Number(nv.phanTramHoaHong ?? 0) }
  }

  async updateEmployee(maNV: string, dto: UpdateEmployeeDto) {
    const nv = await this.prisma.nhanVien.findUnique({ where: { maNV } })
    if (!nv) throw new NotFoundException('Nhân viên không tồn tại')

    const updated = await this.prisma.nhanVien.update({
      where: { maNV },
      data: {
        ...(dto.hoTen && { hoTen: dto.hoTen }),
        ...(dto.chucVu && { chucVu: dto.chucVu }),
        ...(dto.soDienThoai !== undefined && { soDienThoai: dto.soDienThoai }),
        ...(dto.email !== undefined && { email: dto.email }),
        ...(dto.diaChi !== undefined && { diaChi: dto.diaChi }),
        ...(dto.luongCoBan !== undefined && { luongCoBan: dto.luongCoBan }),
        ...(dto.phanTramHoaHong !== undefined && { phanTramHoaHong: dto.phanTramHoaHong }),
      },
    })
    return { ...updated, luongCoBan: Number(updated.luongCoBan ?? 0), phanTramHoaHong: Number(updated.phanTramHoaHong ?? 0) }
  }

  // ─── Schedules ────────────────────────────────────────────────────────────

  async getSchedules(dto: QueryScheduleDto) {
    return this.prisma.lichLamViec.findMany({
      where: {
        ngayLamViec: { gte: new Date(dto.tuNgay), lte: new Date(dto.denNgay) },
        ...(dto.maNV ? { maNV: dto.maNV } : {}),
      },
      include: { nhanVien: { select: { hoTen: true, chucVu: true } } },
      orderBy: [{ ngayLamViec: 'asc' }, { maNV: 'asc' }],
    })
  }

  async bulkCreateSchedules(dto: BulkCreateScheduleDto) {
    return this.prisma.$transaction(async (tx) => {
      const results = []
      for (const s of dto.schedules) {
        const ngay = new Date(s.ngayLamViec)
        const existing = await tx.lichLamViec.findFirst({
          where: { maNV: s.maNV, ngayLamViec: ngay },
        })
        if (existing) {
          const updated = await tx.lichLamViec.update({
            where: { maLich: existing.maLich },
            data: { caLamViec: s.caLamViec, ghiChu: s.ghiChu },
          })
          results.push(updated)
        } else {
          const maLich = `LLV${randomBytes(3).toString('hex').toUpperCase()}`
          const created = await tx.lichLamViec.create({
            data: { maLich, maNV: s.maNV, ngayLamViec: ngay, caLamViec: s.caLamViec, ghiChu: s.ghiChu },
          })
          results.push(created)
        }
      }
      return results
    })
  }

  async deleteSchedule(maLich: string) {
    const existing = await this.prisma.lichLamViec.findUnique({ where: { maLich } })
    if (!existing) throw new NotFoundException('Lịch làm việc không tồn tại')
    return this.prisma.lichLamViec.delete({ where: { maLich } })
  }

  // ─── Attendance ───────────────────────────────────────────────────────────

  async listAttendance(params?: { maNV?: string; thang?: number; nam?: number; page?: number }) {
    const { maNV, thang, nam, page = 1 } = params ?? {}
    const LIMIT = 30

    const where: Record<string, unknown> = {}
    if (maNV) where['maNV'] = maNV
    if (thang && nam) {
      where['ngayChamCong'] = {
        gte: new Date(nam, thang - 1, 1),
        lte: new Date(nam, thang, 0, 23, 59, 59),
      }
    }

    const [items, total] = await Promise.all([
      this.prisma.chamCong.findMany({
        where,
        include: { nhanVien: { select: { hoTen: true } } },
        skip: (page - 1) * LIMIT,
        take: LIMIT,
        orderBy: { ngayChamCong: 'desc' },
      }),
      this.prisma.chamCong.count({ where }),
    ])
    return { items, total }
  }

  async createAttendance(dto: CreateAttendanceDto) {
    const maCC = `CC${randomBytes(3).toString('hex').toUpperCase()}`
    return this.prisma.chamCong.create({
      data: {
        maCC,
        maNV: dto.maNV,
        ngayChamCong: new Date(dto.ngayChamCong),
        gioVao: dto.gioVao ? new Date(dto.gioVao) : undefined,
        gioRa: dto.gioRa ? new Date(dto.gioRa) : undefined,
        trangThai: dto.trangThai ?? TrangThaiChamCong.HopLe,
        ghiChu: dto.ghiChu,
      },
      include: { nhanVien: { select: { hoTen: true } } },
    })
  }

  // ─── Leaves ───────────────────────────────────────────────────────────────

  async listLeaves(params?: { maNV?: string; trangThaiDuyet?: TrangThaiDuyetPhep; page?: number }) {
    const { maNV, trangThaiDuyet, page = 1 } = params ?? {}
    const LIMIT = 20

    const where = {
      ...(maNV ? { maNV } : {}),
      ...(trangThaiDuyet ? { trangThaiDuyet } : {}),
    }

    const [items, total] = await Promise.all([
      this.prisma.ngayPhep.findMany({
        where,
        include: { nhanVien: { select: { hoTen: true, chucVu: true } } },
        skip: (page - 1) * LIMIT,
        take: LIMIT,
        orderBy: { ngayNop: 'desc' },
      }),
      this.prisma.ngayPhep.count({ where }),
    ])
    return { items, total }
  }

  async createLeave(dto: CreateLeaveDto) {
    const maNP = `NP${randomBytes(3).toString('hex').toUpperCase()}`
    if (new Date(dto.denNgay) < new Date(dto.tuNgay)) {
      throw new BadRequestException('Ngày kết thúc phải sau ngày bắt đầu')
    }
    return this.prisma.ngayPhep.create({
      data: {
        maNP,
        maNV: dto.maNV,
        loaiPhep: dto.loaiPhep,
        tuNgay: new Date(dto.tuNgay),
        denNgay: new Date(dto.denNgay),
        lyDo: dto.lyDo,
      },
      include: { nhanVien: { select: { hoTen: true } } },
    })
  }

  async approveLeave(maNP: string, dto: ApproveLeaveDto, approverMaNV?: string) {
    const leave = await this.prisma.ngayPhep.findUnique({ where: { maNP } })
    if (!leave) throw new NotFoundException('Đơn nghỉ phép không tồn tại')
    if (leave.trangThaiDuyet !== TrangThaiDuyetPhep.ChoDuyet) {
      throw new BadRequestException('Đơn này đã được xử lý')
    }
    return this.prisma.ngayPhep.update({
      where: { maNP },
      data: { trangThaiDuyet: dto.trangThaiDuyet, nguoiDuyet: approverMaNV },
      include: { nhanVien: { select: { hoTen: true } } },
    })
  }

  // ─── Performance & Payroll ────────────────────────────────────────────────

  async getPerformance(maNV: string, thang: number, nam: number) {
    const startDate = new Date(nam, thang - 1, 1)
    const endDate = new Date(nam, thang, 0, 23, 59, 59)

    const [nhanVien, soPhieuKham, thanhToanAgg, soLanDiMuon, soLanVeSom] = await Promise.all([
      this.prisma.nhanVien.findUniqueOrThrow({
        where: { maNV },
        select: { maNV: true, hoTen: true, chucVu: true, luongCoBan: true, phanTramHoaHong: true },
      }),
      // Count consultations by this doctor
      this.prisma.phieuKham.count({
        where: { maNV, ngayKham: { gte: startDate, lte: endDate } },
      }),
      // Sum revenue from patients this doctor treated (via PhieuKham FK)
      this.prisma.thanhToan.aggregate({
        where: {
          phieuKham: { maNV },
          ngayThanhToan: { gte: startDate, lte: endDate },
        },
        _sum: { daThanhToan: true },
      }),
      // Late arrivals
      this.prisma.chamCong.count({
        where: { maNV, trangThai: 'DiMuon', ngayChamCong: { gte: startDate, lte: endDate } },
      }),
      // Early departures
      this.prisma.chamCong.count({
        where: { maNV, trangThai: 'VeSom', ngayChamCong: { gte: startDate, lte: endDate } },
      }),
    ])

    const tongDoanhThu = Number(thanhToanAgg._sum.daThanhToan ?? 0)
    const phanTramHoaHong = Number(nhanVien.phanTramHoaHong ?? 0)
    const hoaHong = Math.round((tongDoanhThu * phanTramHoaHong) / 100)
    const khauTru = soLanDiMuon * LATE_DEDUCTION + soLanVeSom * EARLY_LEAVE_DEDUCTION
    const luongCoBan = Number(nhanVien.luongCoBan ?? 0)
    const luongDuKien = Math.max(0, luongCoBan + hoaHong - khauTru)

    return {
      maNV: nhanVien.maNV,
      hoTen: nhanVien.hoTen,
      chucVu: nhanVien.chucVu,
      soPhieuKham,
      tongDoanhThu,
      phanTramHoaHong,
      hoaHong,
      soLanDiMuon,
      soLanVeSom,
      khauTru,
      luongCoBan,
      luongDuKien,
    }
  }

  async getPayrollPreview(thang: number, nam: number) {
    const employees = await this.prisma.nhanVien.findMany({
      select: { maNV: true },
    })
    return Promise.all(employees.map((nv) => this.getPerformance(nv.maNV, thang, nam)))
  }
}
