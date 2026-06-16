import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common'
import { TrangThaiPhieuLabo } from '@prisma/client'
import { randomBytes } from 'crypto'
import { PrismaService } from '../prisma/prisma.service'
import { CreateLabOrderDto } from './dto/create-lab-order.dto'
import { QueryLabOrderDto } from './dto/query-lab-order.dto'
import { UpdateLabOrderStatusDto } from './dto/update-lab-order-status.dto'

const ALLOWED_TRANSITIONS: Record<TrangThaiPhieuLabo, TrangThaiPhieuLabo[]> = {
  DRAFT: ['SENT', 'CANCELLED'],
  SENT: ['PROCESSING', 'CANCELLED'],
  PROCESSING: ['RECEIVED', 'CANCELLED'],
  RECEIVED: ['COMPLETED', 'CANCELLED'],
  COMPLETED: [],
  CANCELLED: [],
}

const LAB_ORDER_INCLUDE = {
  phieuKham: {
    select: {
      maPK: true,
      ngayKham: true,
      benhNhan: { select: { maBN: true, hoTen: true, soDienThoai: true } },
    },
  },
  nhaCungCap: { select: { maNCC: true, tenNCC: true } },
  nhanVien: { select: { maNV: true, hoTen: true } },
} as const

@Injectable()
export class LabOrdersService {
  constructor(private readonly prisma: PrismaService) {}

  private serialize(order: any) {
    return { ...order, chiPhiLabo: Number(order.chiPhiLabo) }
  }

  async create(dto: CreateLabOrderDto) {
    if (dto.ngayGiaoHen && new Date(dto.ngayGiaoHen) <= new Date(dto.ngayGui)) {
      throw new BadRequestException('Ngày dự kiến giao hàng phải sau ngày gửi mẫu')
    }

    const [phieuKham, nhaCungCap, nhanVien] = await Promise.all([
      this.prisma.phieuKham.findUnique({ where: { maPK: dto.maPK } }),
      this.prisma.nhaCungCap.findUnique({ where: { maNCC: dto.maNCC } }),
      this.prisma.nhanVien.findUnique({ where: { maNV: dto.maNV } }),
    ])
    if (!phieuKham) throw new NotFoundException(`Phiếu khám ${dto.maPK} không tồn tại`)
    if (!nhaCungCap) throw new NotFoundException(`Nhà cung cấp ${dto.maNCC} không tồn tại`)
    if (!nhanVien) throw new NotFoundException(`Nhân viên ${dto.maNV} không tồn tại`)

    const order = await this.prisma.phieuLabo.create({
      data: {
        maPL: this.genId('PL'),
        maPK: dto.maPK,
        maNCC: dto.maNCC,
        maNV: dto.maNV,
        loaiPhucHinh: dto.loaiPhucHinh,
        viTriRang: dto.viTriRang ?? [],
        chatLieu: dto.chatLieu,
        mauSac: dto.mauSac,
        yeuCauKyThuat: dto.yeuCauKyThuat,
        ngayGui: new Date(dto.ngayGui),
        ngayGiaoHen: dto.ngayGiaoHen ? new Date(dto.ngayGiaoHen) : null,
        chiPhiLabo: dto.chiPhiLabo,
      },
      include: LAB_ORDER_INCLUDE,
    })

    return this.serialize(order)
  }

  async findAll(query: QueryLabOrderDto) {
    const page = Math.max(1, Number(query.page ?? 1))
    const limit = Math.min(100, Math.max(1, Number(query.limit ?? 20)))
    const skip = (page - 1) * limit

    const where = {
      ...(query.trangThai ? { trangThai: query.trangThai } : {}),
      ...(query.maNV ? { maNV: query.maNV } : {}),
      ...(query.ngayGiaoHen ? { ngayGiaoHen: new Date(query.ngayGiaoHen) } : {}),
    }

    const [total, items] = await Promise.all([
      this.prisma.phieuLabo.count({ where }),
      this.prisma.phieuLabo.findMany({
        where,
        skip,
        take: limit,
        orderBy: { ngayGui: 'desc' },
        include: LAB_ORDER_INCLUDE,
      }),
    ])

    return { total, page, limit, items: items.map((o) => this.serialize(o)) }
  }

  async findOne(maPL: string) {
    const order = await this.prisma.phieuLabo.findUnique({
      where: { maPL },
      include: LAB_ORDER_INCLUDE,
    })
    if (!order) throw new NotFoundException(`Phiếu đặt xưởng ${maPL} không tồn tại`)

    return this.serialize(order)
  }

  async updateStatus(maPL: string, dto: UpdateLabOrderStatusDto) {
    const order = await this.prisma.phieuLabo.findUnique({ where: { maPL } })
    if (!order) throw new NotFoundException(`Phiếu đặt xưởng ${maPL} không tồn tại`)

    if (order.trangThai !== dto.trangThai) {
      const allowed = ALLOWED_TRANSITIONS[order.trangThai]
      if (!allowed.includes(dto.trangThai)) {
        throw new BadRequestException(
          `Không thể chuyển trạng thái từ ${order.trangThai} sang ${dto.trangThai}`,
        )
      }
    }

    const updated = await this.prisma.phieuLabo.update({
      where: { maPL },
      data: {
        trangThai: dto.trangThai,
        ketQua: dto.ketQua ?? undefined,
        maBaoHanh: dto.maBaoHanh ?? undefined,
        ngayNhanThuc:
          dto.ngayNhanThuc !== undefined
            ? new Date(dto.ngayNhanThuc)
            : dto.trangThai === 'RECEIVED' && !order.ngayNhanThuc
              ? new Date()
              : undefined,
      },
      include: LAB_ORDER_INCLUDE,
    })

    return this.serialize(updated)
  }

  private genId(prefix: string) {
    return `${prefix}${randomBytes(4).toString('hex').toUpperCase()}`
  }
}
