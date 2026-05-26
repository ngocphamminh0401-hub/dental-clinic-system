import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common'
import { LyDoXuatKho } from '@prisma/client'
import { randomBytes } from 'crypto'
import { PrismaService } from '../prisma/prisma.service'
import { CreateIssueDto } from './dto/create-issue.dto'
import { CreateReceiptDto } from './dto/create-receipt.dto'
import { QuerySupplyDto } from './dto/query-supply.dto'

export interface LowStockRow {
  id: string
  ten: string
  loai: 'vatTieu' | 'thuoc'
  tonKho: number
  tonToiThieu: number
  donViTinh: string
}

export interface ExpiringRow {
  maVT: string
  tenVT: string
  soLuong: number
  hanSuDung: Date
  trangThai: 'expired' | 'expiring'
}

@Injectable()
export class InventoryService {
  constructor(private readonly prisma: PrismaService) {}

  // ─── Dashboard Stats ─────────────────────────────────────────────────────

  async getStats() {
    const [lowStock, expiring, valueResult] = await Promise.all([
      this.getLowStockAlerts(),
      this.getExpiringAlerts(30),
      this.prisma.$queryRaw<[{ total: string | null }]>`
        SELECT SUM("tonKho" * "giaNhap"::numeric) as total FROM "VatTieu"
      `,
    ])

    return {
      tongGiaTri: Number(valueResult[0]?.total ?? 0),
      soMatHangSapHet: lowStock.length,
      soHangCanDate: expiring.length,
    }
  }

  // ─── Alert: Low Stock ─────────────────────────────────────────────────────
  // Raw SQL needed to compare two columns (tonKho <= tonToiThieu)

  async getLowStockAlerts(): Promise<LowStockRow[]> {
    const [supplies, medicines] = await Promise.all([
      this.prisma.$queryRaw<
        Array<{
          maVT: string
          tenVT: string
          tonKho: number
          tonToiThieu: number
          donViTinh: string
        }>
      >`
        SELECT "maVT", "tenVT", "tonKho", "tonToiThieu", "donViTinh"
        FROM "VatTieu"
        WHERE "tonKho" <= "tonToiThieu"
        ORDER BY "tonKho" ASC
      `,
      this.prisma.$queryRaw<
        Array<{
          maThuoc: string
          tenThuoc: string
          tonKho: number
          tonToiThieu: number
          donViTinh: string
        }>
      >`
        SELECT "maThuoc", "tenThuoc", "tonKho", "tonToiThieu", "donViTinh"
        FROM "DanhMucThuoc"
        WHERE "tonToiThieu" IS NOT NULL AND "tonKho" <= "tonToiThieu"
        ORDER BY "tonKho" ASC
      `,
    ])

    const supplyRows: LowStockRow[] = supplies.map((r) => ({
      id: r.maVT,
      ten: r.tenVT,
      loai: 'vatTieu',
      tonKho: Number(r.tonKho),
      tonToiThieu: Number(r.tonToiThieu),
      donViTinh: r.donViTinh,
    }))

    const medicineRows: LowStockRow[] = medicines.map((r) => ({
      id: r.maThuoc,
      ten: r.tenThuoc,
      loai: 'thuoc',
      tonKho: Number(r.tonKho),
      tonToiThieu: Number(r.tonToiThieu),
      donViTinh: r.donViTinh,
    }))

    return [...supplyRows, ...medicineRows].sort((a, b) => a.tonKho - b.tonKho)
  }

  // ─── Alert: Expiring Items ────────────────────────────────────────────────

  async getExpiringAlerts(days = 30): Promise<ExpiringRow[]> {
    const threshold = new Date()
    threshold.setDate(threshold.getDate() + days)

    const rows = await this.prisma.$queryRaw<
      Array<{
        maVT: string
        tenVT: string
        soLuong: number
        hanSuDung: Date
      }>
    >`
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
    `

    const now = new Date()
    return rows.map((r) => ({
      maVT: r.maVT,
      tenVT: r.tenVT,
      soLuong: Number(r.soLuong),
      hanSuDung: r.hanSuDung,
      trangThai: new Date(r.hanSuDung) < now ? 'expired' : 'expiring',
    }))
  }

  // ─── Supplies List ────────────────────────────────────────────────────────

  async listSupplies(dto: QuerySupplyDto) {
    const page = Math.max(1, Number(dto.page ?? 1))
    const limit = Math.min(100, Math.max(1, Number(dto.limit ?? 20)))
    const skip = (page - 1) * limit

    const where = {
      ...(dto.q
        ? { tenVT: { contains: dto.q, mode: 'insensitive' as const } }
        : {}),
      ...(dto.maNhom ? { maNhom: dto.maNhom } : {}),
    }

    const orderBy: Record<string, 'asc' | 'desc'> = {
      [dto.sortBy ?? 'tenVT']: dto.sortDir ?? 'asc',
    }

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
    ])

    return {
      total,
      page,
      limit,
      items: items.map((v) => ({
        ...v,
        giaNhap: Number(v.giaNhap),
        isLowStock: v.tonKho <= v.tonToiThieu,
      })),
    }
  }

  // ─── Suppliers ────────────────────────────────────────────────────────────

  async listSuppliers() {
    return this.prisma.nhaCungCap.findMany({
      where: { loai: { in: ['VatTu', 'CaHai'] } },
      select: { maNCC: true, tenNCC: true, loai: true },
      orderBy: { tenNCC: 'asc' },
    })
  }

  // ─── Receipts ─────────────────────────────────────────────────────────────

  async listReceipts(params: { page?: number; limit?: number } = {}) {
    const page = Math.max(1, params.page ?? 1)
    const limit = Math.min(50, params.limit ?? 20)
    const skip = (page - 1) * limit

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
    ])

    return {
      total,
      page,
      limit,
      items: items.map((r) => ({ ...r, tongGiaTri: Number(r.tongGiaTri) })),
    }
  }

  async getReceipt(maNK: string) {
    const receipt = await this.prisma.phieuNhapKho.findUnique({
      where: { maNK },
      include: {
        nhanVien: { select: { hoTen: true } },
        nhaCungCap: { select: { tenNCC: true } },
        chiTietNhapKhos: {
          include: { vatTieu: { select: { tenVT: true, donViTinh: true } } },
        },
      },
    })
    if (!receipt) throw new NotFoundException(`Phiếu nhập ${maNK} không tồn tại`)

    return {
      ...receipt,
      tongGiaTri: Number(receipt.tongGiaTri),
      chiTietNhapKhos: receipt.chiTietNhapKhos.map((ct) => ({
        ...ct,
        donGia: Number(ct.donGia),
        thanhTien: Number(ct.thanhTien),
      })),
    }
  }

  // ─── Create Receipt (ACID) ────────────────────────────────────────────────

  async createReceipt(dto: CreateReceiptDto) {
    if (!dto.chiTiet.length) {
      throw new BadRequestException('Phiếu nhập phải có ít nhất 1 mặt hàng')
    }

    // Validate all VatTieu exist before transaction
    const maVTs = [...new Set(dto.chiTiet.map((c) => c.maVT))]
    const existing = await this.prisma.vatTieu.findMany({
      where: { maVT: { in: maVTs } },
      select: { maVT: true },
    })
    const foundSet = new Set(existing.map((v) => v.maVT))
    const missing = maVTs.filter((m) => !foundSet.has(m))
    if (missing.length) {
      throw new NotFoundException(`Mã vật tư không tồn tại: ${missing.join(', ')}`)
    }

    return this.prisma.$transaction(async (tx) => {
      const maNK = this.genId('NK')
      const tongGiaTri = dto.chiTiet.reduce(
        (s, c) => s + c.soLuong * c.donGia,
        0,
      )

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
      })

      for (const item of dto.chiTiet) {
        const thanhTien = item.soLuong * item.donGia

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
        })

        // Cộng tonKho
        await tx.vatTieu.update({
          where: { maVT: item.maVT },
          data: { tonKho: { increment: item.soLuong } },
        })
      }

      return tx.phieuNhapKho.findUnique({
        where: { maNK },
        include: {
          chiTietNhapKhos: {
            include: { vatTieu: { select: { tenVT: true, donViTinh: true } } },
          },
          nhaCungCap: { select: { tenNCC: true } },
        },
      })
    })
  }

  // ─── Issues ───────────────────────────────────────────────────────────────

  async listIssues(params: { page?: number; limit?: number } = {}) {
    const page = Math.max(1, params.page ?? 1)
    const limit = Math.min(50, params.limit ?? 20)
    const skip = (page - 1) * limit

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
    ])

    return { total, page, limit, items }
  }

  async getIssue(maXK: string) {
    const issue = await this.prisma.phieuXuatKho.findUnique({
      where: { maXK },
      include: {
        nhanVien: { select: { hoTen: true } },
        chiTietXuatKhos: {
          include: { vatTieu: { select: { tenVT: true, donViTinh: true } } },
        },
      },
    })
    if (!issue) throw new NotFoundException(`Phiếu xuất ${maXK} không tồn tại`)

    return {
      ...issue,
      chiTietXuatKhos: issue.chiTietXuatKhos.map((ct) => ({
        ...ct,
        donGia: Number(ct.donGia),
      })),
    }
  }

  // ─── Create Issue (ACID + stock validation) ───────────────────────────────

  async createIssue(dto: CreateIssueDto) {
    if (!dto.chiTiet.length) {
      throw new BadRequestException('Phiếu xuất phải có ít nhất 1 mặt hàng')
    }

    return this.prisma.$transaction(async (tx) => {
      // Kiểm tra tồn kho cho từng mặt hàng TRƯỚC khi xuất
      for (const item of dto.chiTiet) {
        const vt = await tx.vatTieu.findUnique({
          where: { maVT: item.maVT },
          select: { maVT: true, tenVT: true, tonKho: true },
        })
        if (!vt) {
          throw new NotFoundException(`Mã vật tư không tồn tại: ${item.maVT}`)
        }
        if (vt.tonKho < item.soLuong) {
          throw new BadRequestException(
            `Tồn kho không đủ: ${vt.tenVT} — tồn kho: ${vt.tonKho}, yêu cầu: ${item.soLuong}`,
          )
        }
      }

      const maXK = this.genId('XK')

      await tx.phieuXuatKho.create({
        data: {
          maXK,
          maNV: dto.maNV,
          maPK: dto.maPK,
          ngayXuat: dto.ngayXuat ? new Date(dto.ngayXuat) : new Date(),
          lyDo: dto.lyDo,
          ghiChu: dto.ghiChu,
        },
      })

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
        })

        // Trừ tonKho
        await tx.vatTieu.update({
          where: { maVT: item.maVT },
          data: { tonKho: { decrement: item.soLuong } },
        })
      }

      return tx.phieuXuatKho.findUnique({
        where: { maXK },
        include: {
          chiTietXuatKhos: {
            include: { vatTieu: { select: { tenVT: true, donViTinh: true } } },
          },
        },
      })
    })
  }

  // ─── Helper ───────────────────────────────────────────────────────────────

  private genId(prefix: string) {
    return `${prefix}${randomBytes(4).toString('hex').toUpperCase()}`
  }
}
