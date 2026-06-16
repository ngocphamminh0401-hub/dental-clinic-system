import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common'
import { LoaiNhaCungCap, LyDoXuatKho, PhuongThucThanhToan } from '@prisma/client'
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

export interface MonthlyStatRow {
  thang: string
  tongNhap: number
  tongXuat: number
}

export interface GroupStatRow {
  tenNhom: string
  soMat: number
  giaTri: number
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

  // ─── Chart: Monthly Import/Export ──────────────────────────────────────────

  async getMonthlyStats(period: '30d' | 'quarter' | 'year' = 'year'): Promise<MonthlyStatRow[]> {
    const intervalMap = { '30d': '30 days', quarter: '3 months', year: '12 months' }
    const interval = intervalMap[period]
    const groupFn = period === '30d' ? 'week' : 'month'
    const labelFmt = period === '30d' ? 'DD/MM' : 'MM/YYYY'

    const [nhapRows, xuatRows] = await Promise.all([
      this.prisma.$queryRaw<Array<{ thang: string; tong: string; ts: Date }>>`
        SELECT
          TO_CHAR(DATE_TRUNC(${groupFn}, "ngayNhap"), ${labelFmt}) AS thang,
          SUM("tongGiaTri"::numeric) AS tong,
          DATE_TRUNC(${groupFn}, "ngayNhap") AS ts
        FROM "PhieuNhapKho"
        WHERE "ngayNhap" >= NOW() - CAST(${interval} AS INTERVAL)
        GROUP BY DATE_TRUNC(${groupFn}, "ngayNhap")
        ORDER BY DATE_TRUNC(${groupFn}, "ngayNhap")
      `,
      this.prisma.$queryRaw<Array<{ thang: string; tong: string; ts: Date }>>`
        SELECT
          TO_CHAR(DATE_TRUNC(${groupFn}, p."ngayXuat"), ${labelFmt}) AS thang,
          SUM(ct."soLuong" * ct."donGia"::numeric) AS tong,
          DATE_TRUNC(${groupFn}, p."ngayXuat") AS ts
        FROM "ChiTietXuatKho" ct
        JOIN "PhieuXuatKho" p ON ct."maXK" = p."maXK"
        WHERE p."ngayXuat" >= NOW() - CAST(${interval} AS INTERVAL)
        GROUP BY DATE_TRUNC(${groupFn}, p."ngayXuat")
        ORDER BY DATE_TRUNC(${groupFn}, p."ngayXuat")
      `,
    ])

    const map = new Map<string, MonthlyStatRow & { _ts: Date }>()
    for (const r of nhapRows) {
      map.set(r.thang, { thang: r.thang, tongNhap: Number(r.tong), tongXuat: 0, _ts: r.ts })
    }
    for (const r of xuatRows) {
      const ex = map.get(r.thang)
      if (ex) ex.tongXuat = Number(r.tong)
      else map.set(r.thang, { thang: r.thang, tongNhap: 0, tongXuat: Number(r.tong), _ts: r.ts })
    }

    return Array.from(map.values())
      .sort((a, b) => a._ts.getTime() - b._ts.getTime())
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      .map(({ _ts, ...rest }) => rest)
  }

  // ─── Chart: Top 5 most consumed supplies ──────────────────────────────────

  async getTop5Supplies(period: '30d' | 'quarter' | 'year' = '30d'): Promise<
    Array<{ maVT: string; tenVT: string; tongXuat: number }>
  > {
    const intervalMap = { '30d': '30 days', quarter: '3 months', year: '12 months' }
    const interval = intervalMap[period]
    return this.prisma.$queryRaw<Array<{ maVT: string; tenVT: string; tongXuat: number }>>`
      SELECT
        vt."maVT",
        vt."tenVT",
        CAST(SUM(cx."soLuong") AS INTEGER) AS "tongXuat"
      FROM "ChiTietXuatKho" cx
      JOIN "PhieuXuatKho" px ON cx."maXK" = px."maXK"
      JOIN "VatTieu" vt ON cx."maVT" = vt."maVT"
      WHERE px."ngayXuat" >= NOW() - CAST(${interval} AS INTERVAL)
      GROUP BY vt."maVT", vt."tenVT"
      ORDER BY "tongXuat" DESC
      LIMIT 5
    `
  }

  // ─── Chart: Supply by Group ────────────────────────────────────────────────

  async getGroupStats(): Promise<GroupStatRow[]> {
    const rows = await this.prisma.$queryRaw<
      Array<{ tenNhom: string; soMat: string; giaTri: string }>
    >`
      SELECT
        COALESCE(d."tenNhom", 'Chưa phân nhóm') AS "tenNhom",
        COUNT(v."maVT")::text AS "soMat",
        COALESCE(SUM(v."tonKho" * v."giaNhap"::numeric), 0)::text AS "giaTri"
      FROM "VatTieu" v
      LEFT JOIN "DanhMucVatTieu" d ON v."maNhom" = d."maNhom"
      GROUP BY COALESCE(d."tenNhom", 'Chưa phân nhóm')
      ORDER BY "giaTri" DESC
    `
    return rows.map((r) => ({
      tenNhom: r.tenNhom,
      soMat: Number(r.soMat),
      giaTri: Number(r.giaTri),
    }))
  }

  // ─── Alert: Low Stock ─────────────────────────────────────────────────────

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

  // ─── Supply: Create new ───────────────────────────────────────────────────

  async createSupply(dto: import('./dto/create-supply.dto').CreateSupplyDto) {
    const existing = await this.prisma.vatTieu.findUnique({ where: { maVT: dto.maVT } })
    if (existing) throw new BadRequestException(`Mã vật tư đã tồn tại: ${dto.maVT}`)
    const item = await this.prisma.vatTieu.create({
      data: {
        maVT: dto.maVT.trim().toUpperCase(),
        tenVT: dto.tenVT.trim(),
        donViTinh: dto.donViTinh.trim(),
        tonToiThieu: dto.tonToiThieu,
        giaNhap: dto.giaNhap,
        maNhom: dto.maNhom || null,
        maNCC: dto.maNCC || null,
        viTriLuu: dto.viTriLuu || null,
      },
      include: { danhMucVatTieu: { select: { tenNhom: true } }, nhaCungCap: { select: { tenNCC: true } } },
    })
    return { ...item, giaNhap: Number(item.giaNhap), isLowStock: item.tonKho <= item.tonToiThieu }
  }

  // ─── Supply: Lookup by maVT ───────────────────────────────────────────────

  async getSupplyStock(maVT: string) {
    const vt = await this.prisma.vatTieu.findUnique({
      where: { maVT },
      select: { maVT: true, tenVT: true, tonKho: true, donViTinh: true, tonToiThieu: true },
    })
    if (!vt) throw new NotFoundException(`Mã vật tư không tồn tại: ${maVT}`)
    return vt
  }

  // ─── Suppliers ────────────────────────────────────────────────────────────

  async listSuppliers(loai?: 'VatTu' | 'Labo') {
    const inTypes: LoaiNhaCungCap[] =
      loai === 'Labo'
        ? [LoaiNhaCungCap.Labo, LoaiNhaCungCap.CaHai]
        : [LoaiNhaCungCap.VatTu, LoaiNhaCungCap.CaHai]
    return this.prisma.nhaCungCap.findMany({
      where: { loai: { in: inTypes } },
      select: { maNCC: true, tenNCC: true, loai: true, duNo: true },
      orderBy: { tenNCC: 'asc' },
    })
  }

  // ─── Pay Supplier Debt ────────────────────────────────────────────────────

  async paySupplierDebt(
    maNCC: string,
    soTien: number,
    phuongThuc: PhuongThucThanhToan,
    maNV: string,
    ghiChu?: string,
  ) {
    const ncc = await this.prisma.nhaCungCap.findUnique({ where: { maNCC } })
    if (!ncc) throw new NotFoundException(`Nhà cung cấp không tồn tại: ${maNCC}`)
    if (soTien <= 0) throw new BadRequestException('Số tiền phải lớn hơn 0')
    if (soTien > Number(ncc.duNo)) {
      throw new BadRequestException(
        `Số tiền trả nợ (${soTien}) vượt quá dư nợ hiện tại (${ncc.duNo})`,
      )
    }

    // Ensure "Trả nợ NCC" expense category exists
    await this.prisma.danhMucKhoanChi.upsert({
      where: { maKhoanChi: 'KC-NCC' },
      create: { maKhoanChi: 'KC-NCC', tenKhoanChi: 'Trả nợ nhà cung cấp', trangThai: 1 },
      update: {},
    })

    return this.prisma.$transaction(async (tx) => {
      await tx.khoanChi.create({
        data: {
          maKhoanChi: 'KC-NCC',
          maNV,
          soTien,
          phuongThuc,
          ngay: new Date(),
          hoaDonChungTu: `Trả nợ NCC: ${ncc.tenNCC}`,
          ghiChu: ghiChu ?? null,
        },
      })

      return tx.nhaCungCap.update({
        where: { maNCC },
        data: { duNo: { decrement: soTien } },
        select: { maNCC: true, tenNCC: true, duNo: true },
      })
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

  // ─── Create Receipt (ACID + payment logic) ────────────────────────────────

  async createReceipt(dto: CreateReceiptDto) {
    if (!dto.chiTiet.length) {
      throw new BadRequestException('Phiếu nhập phải có ít nhất 1 mặt hàng')
    }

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

    // Ensure "Mua vật tư" expense category exists
    await this.prisma.danhMucKhoanChi.upsert({
      where: { maKhoanChi: 'KC-VT' },
      create: { maKhoanChi: 'KC-VT', tenKhoanChi: 'Mua vật tư kho', trangThai: 1 },
      update: {},
    })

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

        await tx.vatTieu.update({
          where: { maVT: item.maVT },
          data: { tonKho: { increment: item.soLuong } },
        })
      }

      // ── Thanh toán ────────────────────────────────────────────────────────
      const hinh = dto.hinhThucThanhToan
      if (hinh && hinh !== 'ghiNo' && dto.phuongThuc) {
        const soTienPay =
          hinh === 'toanBo'
            ? tongGiaTri
            : Math.min(dto.soTienThanhToan ?? 0, tongGiaTri)

        if (soTienPay > 0) {
          await tx.khoanChi.create({
            data: {
              maKhoanChi: 'KC-VT',
              maNV: dto.maNV,
              soTien: soTienPay,
              phuongThuc: dto.phuongThuc,
              ngay: new Date(),
              hoaDonChungTu: dto.soHoaDon ?? maNK,
              ghiChu: `Thanh toán phiếu nhập ${maNK}`,
            },
          })
        }

        // Phần còn lại ghi nợ NCC
        const conLai = tongGiaTri - soTienPay
        if (conLai > 0 && dto.maNCC) {
          await tx.nhaCungCap.update({
            where: { maNCC: dto.maNCC },
            data: { duNo: { increment: conLai } },
          })
        }
      } else if (hinh === 'ghiNo' && dto.maNCC) {
        // Ghi nợ toàn bộ
        await tx.nhaCungCap.update({
          where: { maNCC: dto.maNCC },
          data: { duNo: { increment: tongGiaTri } },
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
