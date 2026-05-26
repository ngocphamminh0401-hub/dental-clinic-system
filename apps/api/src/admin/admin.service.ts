import { Injectable, ConflictException, NotFoundException } from '@nestjs/common'
import { randomBytes } from 'crypto'
import { PrismaService } from '../prisma/prisma.service'
import { AuthService } from '../auth/auth.service'
import { CreateAccountDto } from './dto/create-account.dto'
import { UpdateAccountDto } from './dto/update-account.dto'
import { UpdatePermissionsDto } from './dto/update-permissions.dto'
import { CreateServiceDto } from './dto/create-service.dto'
import { UpdateServiceDto } from './dto/update-service.dto'
import { QueryLogDto } from './dto/query-log.dto'

const CHUC_NANGS = [
  'BenhNhan', 'LichHen', 'PhieuKham', 'HoaDon',
  'CongNo', 'DoanhThu', 'Kho', 'DanhMuc', 'NhanVien', 'BaoCao',
]

@Injectable()
export class AdminService {
  constructor(
    private prisma: PrismaService,
    private authService: AuthService,
  ) {}

  // ─── Accounts ─────────────────────────────────────────────────────────────

  async listAccounts() {
    const accounts = await this.prisma.taiKhoan.findMany({
      include: { nhanVien: true },
      orderBy: { ngayTao: 'desc' },
    })
    return accounts.map((a) => ({
      maTK: a.maTK,
      tenDangNhap: a.tenDangNhap,
      vaiTro: a.vaiTro,
      trangThai: a.trangThai,
      ngayTao: a.ngayTao,
      nhanVien: a.nhanVien
        ? {
            maNV: a.nhanVien.maNV,
            hoTen: a.nhanVien.hoTen,
            chucVu: a.nhanVien.chucVu,
            soDienThoai: a.nhanVien.soDienThoai,
            email: a.nhanVien.email,
          }
        : null,
    }))
  }

  async createAccount(dto: CreateAccountDto) {
    const existing = await this.prisma.taiKhoan.findUnique({
      where: { tenDangNhap: dto.tenDangNhap },
    })
    if (existing) throw new ConflictException('Tên đăng nhập đã tồn tại')

    const maTK = `TK${randomBytes(3).toString('hex').toUpperCase()}`
    const maNV = `NV${randomBytes(3).toString('hex').toUpperCase()}`
    const hashedPw = await this.authService.hashPassword(dto.matKhau)

    return this.prisma.$transaction(async (tx) => {
      const tk = await tx.taiKhoan.create({
        data: { maTK, tenDangNhap: dto.tenDangNhap, matKhau: hashedPw, vaiTro: dto.vaiTro },
      })
      const nv = await tx.nhanVien.create({
        data: { maNV, maTK: tk.maTK, hoTen: dto.hoTen, chucVu: dto.chucVu, soDienThoai: dto.soDienThoai, email: dto.email },
      })
      await tx.phanQuyen.createMany({
        data: CHUC_NANGS.map((tenChucNang) => ({
          maTK: tk.maTK, tenChucNang, quyenXem: 0, quyenThem: 0, quyenSua: 0, quyenXoa: 0,
        })),
      })
      return { maTK: tk.maTK, tenDangNhap: tk.tenDangNhap, vaiTro: tk.vaiTro, nhanVien: nv }
    })
  }

  async updateAccount(maTK: string, dto: UpdateAccountDto) {
    const tk = await this.prisma.taiKhoan.findUnique({ where: { maTK } })
    if (!tk) throw new NotFoundException('Tài khoản không tồn tại')

    const tkData: { trangThai?: number; matKhau?: string } = {}
    if (dto.trangThai !== undefined) tkData.trangThai = dto.trangThai ? 1 : 0
    if (dto.matKhau) tkData.matKhau = await this.authService.hashPassword(dto.matKhau)

    const nvData: { hoTen?: string; chucVu?: string; soDienThoai?: string } = {}
    if (dto.hoTen) nvData.hoTen = dto.hoTen
    if (dto.chucVu) nvData.chucVu = dto.chucVu
    if (dto.soDienThoai) nvData.soDienThoai = dto.soDienThoai

    return this.prisma.$transaction(async (tx) => {
      const updated = await tx.taiKhoan.update({ where: { maTK }, data: tkData })
      if (Object.keys(nvData).length) {
        await tx.nhanVien.updateMany({ where: { maTK }, data: nvData })
      }
      return { maTK: updated.maTK, tenDangNhap: updated.tenDangNhap, vaiTro: updated.vaiTro, trangThai: updated.trangThai }
    })
  }

  // ─── Permissions ──────────────────────────────────────────────────────────

  async getPermissions(maTK: string) {
    const perms = await this.prisma.phanQuyen.findMany({ where: { maTK } })
    const permMap = new Map(perms.map((p) => [p.tenChucNang, p]))
    return CHUC_NANGS.map((cn) => {
      const p = permMap.get(cn)
      return {
        tenChucNang: cn,
        quyenXem: p ? Boolean(p.quyenXem) : false,
        quyenThem: p ? Boolean(p.quyenThem) : false,
        quyenSua: p ? Boolean(p.quyenSua) : false,
        quyenXoa: p ? Boolean(p.quyenXoa) : false,
      }
    })
  }

  async updatePermissions(maTK: string, dto: UpdatePermissionsDto) {
    const tk = await this.prisma.taiKhoan.findUnique({ where: { maTK } })
    if (!tk) throw new NotFoundException('Tài khoản không tồn tại')

    await this.prisma.$transaction(async (tx) => {
      await tx.phanQuyen.deleteMany({ where: { maTK } })
      await tx.phanQuyen.createMany({
        data: dto.permissions.map((p) => ({
          maTK,
          tenChucNang: p.tenChucNang,
          quyenXem: p.quyenXem ? 1 : 0,
          quyenThem: p.quyenThem ? 1 : 0,
          quyenSua: p.quyenSua ? 1 : 0,
          quyenXoa: p.quyenXoa ? 1 : 0,
        })),
      })
    })

    return this.getPermissions(maTK)
  }

  // ─── Service Catalog ──────────────────────────────────────────────────────

  async listServices(params?: { q?: string; nhom?: string; page?: number; limit?: number }) {
    const { q, nhom, page = 1, limit = 50 } = params ?? {}
    const where = {
      ...(q ? { tenThuThuat: { contains: q, mode: 'insensitive' as const } } : {}),
      ...(nhom ? { nhom } : {}),
    }
    const [items, total] = await Promise.all([
      this.prisma.danhMucThuThuat.findMany({
        where,
        skip: (page - 1) * limit,
        take: limit,
        orderBy: [{ nhom: 'asc' }, { tenThuThuat: 'asc' }],
      }),
      this.prisma.danhMucThuThuat.count({ where }),
    ])
    return { items: items.map((i) => ({ ...i, giaDichVu: Number(i.giaDichVu) })), total }
  }

  async createService(dto: CreateServiceDto) {
    const maThuThuat = `TT${randomBytes(3).toString('hex').toUpperCase()}`
    const item = await this.prisma.danhMucThuThuat.create({
      data: { maThuThuat, ...dto },
    })
    return { ...item, giaDichVu: Number(item.giaDichVu) }
  }

  async updateService(maThuThuat: string, dto: UpdateServiceDto) {
    const item = await this.prisma.danhMucThuThuat.update({
      where: { maThuThuat },
      data: dto,
    })
    return { ...item, giaDichVu: Number(item.giaDichVu) }
  }

  // ─── Audit Log ────────────────────────────────────────────────────────────

  async getLogs(dto: QueryLogDto) {
    const { maTK, tuNgay, denNgay, action, entity, page = 1, limit = 30 } = dto
    const where = {
      ...(maTK ? { maTK } : {}),
      ...(action ? { action } : {}),
      ...(entity ? { entity: { contains: entity, mode: 'insensitive' as const } } : {}),
      ...((tuNgay || denNgay)
        ? {
            timestamp: {
              ...(tuNgay ? { gte: new Date(tuNgay) } : {}),
              ...(denNgay ? { lte: new Date(`${denNgay}T23:59:59`) } : {}),
            },
          }
        : {}),
    }
    const [items, total] = await Promise.all([
      this.prisma.systemLog.findMany({
        where,
        include: {
          taiKhoan: { select: { tenDangNhap: true, nhanVien: { select: { hoTen: true } } } },
        },
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { timestamp: 'desc' },
      }),
      this.prisma.systemLog.count({ where }),
    ])
    return { items, total }
  }
}
