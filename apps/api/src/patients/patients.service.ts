import { Injectable, NotFoundException } from '@nestjs/common'
import { Prisma, TinhTrangRang } from '@prisma/client'
import { randomBytes } from 'crypto'
import { PrismaService } from '../prisma/prisma.service'
import { CreatePatientDto } from './dto/create-patient.dto'
import { UpdatePatientDto } from './dto/update-patient.dto'
import { QueryPatientDto } from './dto/query-patient.dto'
import { CheckAllergyDto } from './dto/check-allergy.dto'

@Injectable()
export class PatientsService {
  constructor(private readonly prisma: PrismaService) {}

  // ─── Tạo bệnh nhân mới ────────────────────────────────────────────────────

  async create(dto: CreatePatientDto) {
    const maBN = `BN${randomBytes(4).toString('hex').toUpperCase()}`

    return this.prisma.$transaction(async (tx) => {
      const patient = await tx.benhNhan.create({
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
      })

      if (dto.tienSuBenh && Object.values(dto.tienSuBenh).some(Boolean)) {
        const maTS = `TS${randomBytes(4).toString('hex').toUpperCase()}`
        await tx.tienSuBenh.create({
          data: {
            maTS,
            maBN: patient.maBN,
            ngayGhi: new Date(),
            loaiBenh: dto.tienSuBenh.loaiBenh ?? null,
            moTa: dto.tienSuBenh.moTa ?? null,
            diUng: dto.tienSuBenh.diUng ?? null,
            dangDieuTri: dto.tienSuBenh.dangDieuTri ?? null,
            thuocDangDung: dto.tienSuBenh.thuocDangDung ?? null,
          },
        })
      }

      return patient
    })
  }

  // ─── Tìm kiếm bệnh nhân ───────────────────────────────────────────────────

  async search(query: QueryPatientDto) {
    const { q, hoTen, soDienThoai, maBN, page = 1, limit = 20 } = query
    const skip = (page - 1) * limit

    const where: Prisma.BenhNhanWhereInput = {}

    if (q) {
      where.OR = [
        { hoTen: { contains: q } },
        { soDienThoai: { contains: q } },
        { maBN: { contains: q } },
      ]
    } else {
      if (hoTen) where.hoTen = { contains: hoTen }
      if (soDienThoai) where.soDienThoai = { contains: soDienThoai }
      if (maBN) where.maBN = { contains: maBN }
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
    ])

    return {
      data,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    }
  }

  // ─── Lấy chi tiết bệnh nhân kèm tiền sử & phiếu khám ─────────────────────

  async findOne(maBN: string) {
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
    })

    if (!patient) {
      throw new NotFoundException(`Không tìm thấy bệnh nhân: ${maBN}`)
    }

    return patient
  }

  // ─── Lấy sơ đồ răng theo chuẩn FDI (32 răng người lớn) ───────────────────

  async getDentalChart(maBN: string) {
    await this.findOne(maBN)

    const teeth = [
      '18', '17', '16', '15', '14', '13', '12', '11',
      '21', '22', '23', '24', '25', '26', '27', '28',
      '38', '37', '36', '35', '34', '33', '32', '31',
      '41', '42', '43', '44', '45', '46', '47', '48',
    ]

    const records = await this.prisma.hoSoRang.findMany({
      where: { maBN },
      select: {
        viTriRang: true,
        tinhTrang: true,
        moTaChiTiet: true,
        ghiChu: true,
      },
    })

    const map = new Map(records.map((r) => [r.viTriRang, r]))

    return teeth.map((code) => {
      const data = map.get(code)
      return {
        viTriRang: code,
        tinhTrang: data?.tinhTrang ?? TinhTrangRang.BinhThuong,
        moTaChiTiet: data?.moTaChiTiet ?? null,
        ghiChu: data?.ghiChu ?? null,
      }
    })
  }

  // ─── Cập nhật thông tin bệnh nhân ─────────────────────────────────────────

  async update(maBN: string, dto: UpdatePatientDto) {
    await this.findOne(maBN)
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { tienSuBenh: _ts, ...fields } = dto
    return this.prisma.benhNhan.update({
      where: { maBN },
      data: {
        ...fields,
        ngaySinh: dto.ngaySinh ? new Date(dto.ngaySinh) : undefined,
      },
    })
  }

  async remove(maBN: string) {
    const patient = await this.prisma.benhNhan.findUnique({
      where: { maBN },
      include: { _count: { select: { phieuKhams: true } } },
    })
    if (!patient) throw new NotFoundException(`Không tìm thấy bệnh nhân: ${maBN}`)
    if (patient._count.phieuKhams > 0) {
      throw new Error(`CANNOT_DELETE:${patient._count.phieuKhams}`)
    }
    return this.prisma.benhNhan.delete({ where: { maBN } })
  }

  // ─── Kiểm tra dị ứng thuốc ────────────────────────────────────────────────
  // Logic: Ghép chuỗi diUng từ tất cả TienSuBenh, tìm tên thuốc trùng khớp.
  // So sánh lowercase để tránh case-sensitivity.

  async checkAllergy(dto: CheckAllergyDto): Promise<{
    hasAllergy: boolean
    matched: string[]
  }> {
    const { maBN, tenThuocs } = dto

    const records = await this.prisma.tienSuBenh.findMany({
      where: { maBN },
      select: { diUng: true },
    })

    const allergyText = records
      .map((r) => r.diUng ?? '')
      .join(',')
      .toLowerCase()

    if (!allergyText.trim()) {
      return { hasAllergy: false, matched: [] }
    }

    // Tách từng chất dị ứng riêng để tránh khớp chuỗi con sai
    const allergyTokens = allergyText
      .split(/[,;/\n]+/)
      .map((s) => s.trim())
      .filter(Boolean)

    const matched = tenThuocs.filter((thuoc) => {
      const thuocLower = thuoc.toLowerCase().trim()
      return allergyTokens.some(
        (token) => token.includes(thuocLower) || thuocLower.includes(token),
      )
    })

    return { hasAllergy: matched.length > 0, matched }
  }
}
