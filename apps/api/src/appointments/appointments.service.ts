import { ConflictException, Injectable, NotFoundException } from '@nestjs/common'
import { Prisma, TrangThaiLichHen } from '@prisma/client'
import { randomBytes } from 'crypto'
import { PrismaService } from '../prisma/prisma.service'
import { AppointmentQueue } from './appointments.queue'
import { CreateAppointmentDto } from './dto/create-appointment.dto'
import { UpdateAppointmentDto } from './dto/update-appointment.dto'
import { QueryAppointmentDto } from './dto/query-appointment.dto'

@Injectable()
export class AppointmentsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly queue: AppointmentQueue,
  ) {}

  async create(dto: CreateAppointmentDto) {
    const maLH = `LH${randomBytes(4).toString('hex').toUpperCase()}`
    const ngayGio = new Date(dto.ngayGio)

    await this.checkConflict(dto.maNV, ngayGio, dto.thoiGianDuKien)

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
    })

    this.queue.addReminderJob(appointment).catch(() => {/* Redis optional */})
    return appointment
  }

  async findAll(query: QueryAppointmentDto) {
    const where: Prisma.LichHenWhereInput = {}

    if (query.start || query.end) {
      where.ngayGio = {}
      if (query.start) where.ngayGio.gte = new Date(query.start)
      if (query.end) where.ngayGio.lte = new Date(query.end)
    }

    if (query.maBN) where.maBN = query.maBN

    return this.prisma.lichHen.findMany({
      where,
      orderBy: { ngayGio: 'asc' },
      include: this.baseIncludes(),
    })
  }

  async findOne(maLH: string) {
    const appointment = await this.prisma.lichHen.findUnique({
      where: { maLH },
      include: this.baseIncludes(),
    })

    if (!appointment) throw new NotFoundException(`Khong tim thay lich hen: ${maLH}`)

    return appointment
  }

  async update(maLH: string, dto: UpdateAppointmentDto) {
    const current = await this.prisma.lichHen.findUnique({ where: { maLH } })
    if (!current) throw new NotFoundException(`Khong tim thay lich hen: ${maLH}`)

    const maNV = dto.maNV ?? current.maNV
    const ngayGio = dto.ngayGio ? new Date(dto.ngayGio) : current.ngayGio
    const thoiGianDuKien = dto.thoiGianDuKien ?? current.thoiGianDuKien

    if (dto.maNV || dto.ngayGio || dto.thoiGianDuKien) {
      await this.checkConflict(maNV, ngayGio, thoiGianDuKien, maLH)
    }

    const updated = await this.prisma.lichHen.update({
      where: { maLH },
      data: {
        ...dto,
        ngayGio: dto.ngayGio ? new Date(dto.ngayGio) : undefined,
      },
      include: this.baseIncludes(),
    })

    if (dto.ngayGio) {
      this.queue.addReminderJob(updated).catch(() => {/* Redis optional */})
    }

    if (dto.trangThai === TrangThaiLichHen.HOAN_TAT && current.trangThai !== TrangThaiLichHen.HOAN_TAT) {
      this.queue.addFollowUpJob(updated).catch(() => {/* Redis optional */})
    }

    return updated
  }

  async confirm(maLH: string, ghiChuNV?: string) {
    const appt = await this.prisma.lichHen.findUnique({ where: { maLH } })
    if (!appt) throw new NotFoundException(`Không tìm thấy lịch hẹn: ${maLH}`)

    const stamp = new Date().toLocaleString('vi-VN')
    const note = ghiChuNV
      ? `[Đã xác nhận lúc ${stamp}] ${ghiChuNV}`
      : `[Đã xác nhận lúc ${stamp}]`
    const newGhiChu = appt.ghiChu ? `${appt.ghiChu}\n${note}` : note

    return this.prisma.lichHen.update({
      where: { maLH },
      data: { ghiChu: newGhiChu },
      include: this.baseIncludes(),
    })
  }

  async remind(maLH: string) {
    const appt = await this.prisma.lichHen.findUnique({ where: { maLH } })
    if (!appt) throw new NotFoundException(`Không tìm thấy lịch hẹn: ${maLH}`)

    this.queue.addReminderJob({ ...appt }).catch(() => {/* Redis optional */})
    return { ok: true, maLH }
  }

  async remove(maLH: string) {
    await this.findOne(maLH)
    await this.prisma.lichHen.delete({ where: { maLH } })
    return { maLH }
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
    })
  }

  async checkConflict(
    maNV: string,
    ngayGio: Date,
    thoiGianDuKien: number,
    excludeMaLH?: string,
  ) {
    const newEnd = new Date(ngayGio.getTime() + thoiGianDuKien * 60 * 1000)

    // Fetch candidates: same doctor, not absent, starts before new slot ends
    const candidates = await this.prisma.lichHen.findMany({
      where: {
        maNV,
        trangThai: { not: TrangThaiLichHen.VANG_MAT },
        ngayGio: { lt: newEnd },
        ...(excludeMaLH ? { maLH: { not: excludeMaLH } } : {}),
      },
      select: { maLH: true, ngayGio: true, thoiGianDuKien: true },
    })

    const hasConflict = candidates.some((c) => {
      const cEnd = new Date(c.ngayGio.getTime() + c.thoiGianDuKien * 60_000)
      return cEnd > ngayGio
    })

    if (hasConflict) {
      throw new ConflictException('Bác sĩ đã có lịch hẹn trùng giờ')
    }
  }

  private baseIncludes() {
    return {
      benhNhan: { select: { maBN: true, hoTen: true, soDienThoai: true } },
      nhanVien: { select: { maNV: true, hoTen: true, chucVu: true } },
    }
  }
}
