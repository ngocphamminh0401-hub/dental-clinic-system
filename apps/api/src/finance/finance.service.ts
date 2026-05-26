import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common'
import {
  PhuongThucThanhToan,
  TrangThaiCongNo,
  TrangThaiThanhToan,
} from '@prisma/client'
import { randomBytes } from 'crypto'
import { PrismaService } from '../prisma/prisma.service'
import { CollectDebtDto } from './dto/collect-debt.dto'
import { ProcessPaymentDto } from './dto/process-payment.dto'
import { QueryRevenueDto } from './dto/query-revenue.dto'

const DEFAULT_CAT = 'DICHVU'
const DEFAULT_CAT_NAME = 'Dịch vụ điều trị'

@Injectable()
export class FinanceService {
  constructor(private readonly prisma: PrismaService) {}

  // ─── Generate Draft Invoice ──────────────────────────────────────────────

  async generateDraftInvoice(maPK: string) {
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
    })

    if (!pk) throw new NotFoundException(`Phiếu khám ${maPK} không tồn tại`)

    const chiTietDichVu = pk.chiTietDieuTris.map((ct) => ({
      ten: ct.thuThuat.tenThuThuat,
      viTriRang: ct.viTriRang ?? undefined,
      soLuong: ct.soLuong,
      donGia: Number(ct.donGia),
      thanhTien: Number(ct.thanhTien),
    }))

    const chiTietThuoc = pk.donThuocs.flatMap((dt) =>
      dt.chiTietDonThuocs.map((ct) => ({
        ten: ct.danhMucThuoc.tenThuoc,
        donViTinh: ct.donViTinh || ct.danhMucThuoc.donViTinh,
        soLuong: ct.soLuong,
        donGia: Number(ct.donGia),
        thanhTien: ct.soLuong * Number(ct.donGia),
      })),
    )

    const tongTienDichVu = chiTietDichVu.reduce((s, c) => s + c.thanhTien, 0)
    const tongTienThuoc = chiTietThuoc.reduce((s, c) => s + c.thanhTien, 0)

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
    }
  }

  // ─── List Invoices ────────────────────────────────────────────────────────

  async listInvoices(params: {
    page?: number
    limit?: number
    trangThai?: TrangThaiThanhToan
    tuNgay?: string
    denNgay?: string
  }) {
    const { page = 1, limit = 20, trangThai, tuNgay, denNgay } = params
    const skip = (page - 1) * limit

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
    }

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
    ])

    return {
      total,
      page,
      limit,
      items: items.map((tt) => this.serializeThanhToan(tt)),
    }
  }

  // ─── Get Invoice Detail ───────────────────────────────────────────────────

  async getInvoice(maTT: string) {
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
    })
    if (!tt) throw new NotFoundException(`Hóa đơn ${maTT} không tồn tại`)
    return this.serializeThanhToan(tt)
  }

  // ─── Create Invoice + Initial Payment (ACID) ─────────────────────────────

  async createInvoice(dto: ProcessPaymentDto) {
    const existing = await this.prisma.thanhToan.findFirst({
      where: { maPK: dto.maPK },
      select: { maTT: true },
    })
    if (existing) {
      throw new BadRequestException(
        `Phiếu khám ${dto.maPK} đã có hóa đơn ${existing.maTT}`,
      )
    }

    return this.prisma.$transaction(async (tx) => {
      await tx.danhMucKhoanThu.upsert({
        where: { maKhoanThu: DEFAULT_CAT },
        create: { maKhoanThu: DEFAULT_CAT, tenKhoanThu: DEFAULT_CAT_NAME },
        update: {},
      })

      const tongTien = dto.tongTienDichVu + dto.tongTienThuoc
      const giamGia = dto.giamGia ?? 0
      const thanhTienThuc = tongTien - giamGia
      const soTienThu = dto.soTienThu
      const conLai = thanhTienThuc - soTienThu

      const trangThai: TrangThaiThanhToan =
        conLai <= 0
          ? TrangThaiThanhToan.DaThanhToan
          : soTienThu > 0
            ? TrangThaiThanhToan.No
            : TrangThaiThanhToan.ChuaThanhToan

      const maTT = this.genId('TT')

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
      })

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
        })
      }

      if (conLai > 0) {
        await tx.congNo.create({
          data: {
            maCN: this.genId('CN'),
            maTT,
            soTienNo: conLai,
            ngayPhatSinh: new Date(),
            ngayHen: dto.ngayHenTra ? new Date(dto.ngayHenTra) : null,
            trangThai: TrangThaiCongNo.ChuaThu,
          },
        })
      }

      return tx.thanhToan.findUnique({
        where: { maTT },
        include: { congNo: true, khoanThus: true },
      })
    })
  }

  // ─── Collect Additional Payment (ACID) ───────────────────────────────────

  async collectPayment(maTT: string, dto: CollectDebtDto) {
    const tt = await this.prisma.thanhToan.findUnique({
      where: { maTT },
      include: { congNo: true },
    })
    if (!tt) throw new NotFoundException(`Hóa đơn ${maTT} không tồn tại`)
    if (tt.trangThai === TrangThaiThanhToan.DaThanhToan) {
      throw new BadRequestException('Hóa đơn đã được thanh toán đầy đủ')
    }

    return this.prisma.$transaction(async (tx) => {
      await tx.danhMucKhoanThu.upsert({
        where: { maKhoanThu: DEFAULT_CAT },
        create: { maKhoanThu: DEFAULT_CAT, tenKhoanThu: DEFAULT_CAT_NAME },
        update: {},
      })

      const newDaThanhToan = Number(tt.daThanhToan) + dto.soTien
      const newConLai = Math.max(0, Number(tt.thanhTienThuc) - newDaThanhToan)
      const newTrangThai: TrangThaiThanhToan =
        newConLai <= 0 ? TrangThaiThanhToan.DaThanhToan : TrangThaiThanhToan.No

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
      })

      await tx.thanhToan.update({
        where: { maTT },
        data: {
          daThanhToan: newDaThanhToan,
          conLai: newConLai,
          trangThai: newTrangThai,
        },
      })

      if (tt.congNo) {
        await tx.congNo.update({
          where: { maCN: tt.congNo.maCN },
          data:
            newConLai <= 0
              ? { soTienNo: 0, ngayThu: new Date(), trangThai: TrangThaiCongNo.DaThu }
              : { soTienNo: newConLai },
        })
      }

      return tx.thanhToan.findUnique({
        where: { maTT },
        include: {
          congNo: true,
          khoanThus: { orderBy: { ngay: 'desc' } },
        },
      })
    })
  }

  // ─── List Debts ───────────────────────────────────────────────────────────

  async listDebts(params: {
    trangThai?: TrangThaiCongNo
    page?: number
    limit?: number
  }) {
    const { page = 1, limit = 20, trangThai } = params
    const skip = (page - 1) * limit

    const where = trangThai
      ? { trangThai }
      : { trangThai: { not: TrangThaiCongNo.DaThu } }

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
    ])

    return {
      total,
      page,
      limit,
      items: items.map((cn) => ({
        ...cn,
        soTienNo: Number(cn.soTienNo),
        thanhToan: cn.thanhToan ? this.serializeThanhToan(cn.thanhToan) : null,
      })),
    }
  }

  // ─── Revenue Report ───────────────────────────────────────────────────────

  async getRevenueReport(dto: QueryRevenueDto) {
    const dateFilter: { gte?: Date; lte?: Date } = {}
    if (dto.tuNgay) dateFilter.gte = new Date(dto.tuNgay)
    if (dto.denNgay) dateFilter.lte = new Date(dto.denNgay)
    const hasDates = Object.keys(dateFilter).length > 0

    const baseWhere = {
      trangThai: { not: TrangThaiThanhToan.ChuaThanhToan as TrangThaiThanhToan },
      ...(hasDates ? { ngayThanhToan: dateFilter } : {}),
    }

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
    ])

    const maNVs = byNhanVienRaw.map((b) => b.maNV)
    const nvList = await this.prisma.nhanVien.findMany({
      where: { maNV: { in: maNVs } },
      select: { maNV: true, hoTen: true },
    })
    const nvMap = new Map(nvList.map((n) => [n.maNV, n.hoTen]))

    // Group by period in JS (avoids DB-specific date_trunc)
    const periodMap = new Map<string, number>()
    for (const inv of invoices) {
      const d = new Date(inv.ngayThanhToan)
      const key =
        dto.theo === 'thang'
          ? `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
          : d.toISOString().split('T')[0]
      periodMap.set(key, (periodMap.get(key) ?? 0) + Number(inv.daThanhToan))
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
        phuongThuc: b.phuongThuc as string,
        soTien: Number(b._sum.soTien ?? 0),
      })),
      byNhanVien: byNhanVienRaw.map((b) => ({
        maNV: b.maNV,
        hoTen: nvMap.get(b.maNV) ?? b.maNV,
        soTien: Number(b._sum.daThanhToan ?? 0),
      })),
    }
  }

  // ─── Helpers ─────────────────────────────────────────────────────────────

  private genId(prefix: string) {
    return `${prefix}${randomBytes(4).toString('hex').toUpperCase()}`
  }

  private serializeThanhToan(tt: any) {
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
      khoanThus: (tt.khoanThus ?? []).map((kt: any) => ({
        ...kt,
        soTien: Number(kt.soTien),
      })),
    }
  }
}
