import { Injectable } from '@nestjs/common'
import { Prisma, TrangThaiChiTietDieuTri } from '@prisma/client'
import { randomBytes } from 'crypto'
import { PrismaService } from '../prisma/prisma.service'
import { CreateTreatmentRecordDto } from './dto/create-treatment-record.dto'

@Injectable()
export class TreatmentsService {
  constructor(private readonly prisma: PrismaService) {}

  async listProcedures() {
    const items = await this.prisma.danhMucThuThuat.findMany({
      where: { trangThai: 1 },
      orderBy: [{ nhom: 'asc' }, { tenThuThuat: 'asc' }],
    })
    return items.map((i) => ({ ...i, giaDichVu: Number(i.giaDichVu) }))
  }

  async createTreatmentRecord(dto: CreateTreatmentRecordDto) {
    return this.prisma.$transaction(async (tx) => {
      const maPK = this.generateId('PK')

      const phieuKham = await tx.phieuKham.create({
        data: {
          maPK,
          maBN: dto.phieuKham.maBN,
          maNV: dto.phieuKham.maNV,
          ngayKham: new Date(dto.phieuKham.ngayKham),
          trieuChung: dto.phieuKham.trieuChung,
          chuanDoan: dto.phieuKham.chuanDoan,
          keHoachDieuTri: dto.phieuKham.keHoachDieuTri,
          luuY: dto.phieuKham.luuY,
          ngayTaiKham: dto.phieuKham.ngayTaiKham ? new Date(dto.phieuKham.ngayTaiKham) : null,
        },
      })

      if (dto.chiTietDieuTri.length > 0) {
        await tx.chiTietDieuTri.createMany({
          data: dto.chiTietDieuTri.map((item) => ({
            maCTDT: this.generateId('CTDT'),
            maPK,
            maThuThuat: item.maThuThuat,
            viTriRang: item.viTriRang,
            soLuong: item.soLuong,
            donGia: item.donGia,
            thanhTien: item.thanhTien ?? item.soLuong * item.donGia,
            trangThai: item.trangThai ?? TrangThaiChiTietDieuTri.ChuaThucHien,
            ghiChu: item.ghiChu,
          })),
        })
      }

      for (const update of dto.hoSoRangUpdates) {
        const existing = await tx.hoSoRang.findFirst({
          where: {
            maBN: dto.phieuKham.maBN,
            viTriRang: update.viTriRang,
          },
        })

        if (existing) {
          await tx.hoSoRang.update({
            where: { maHSR: existing.maHSR },
            data: {
              tinhTrang: update.tinhTrang,
              moTaChiTiet: update.moTaChiTiet,
              ghiChu: update.ghiChu,
              ngayCapNhat: new Date(),
              maNV: dto.phieuKham.maNV,
            },
          })
        } else {
          await tx.hoSoRang.create({
            data: {
              maHSR: this.generateId('HSR'),
              maBN: dto.phieuKham.maBN,
              viTriRang: update.viTriRang,
              tinhTrang: update.tinhTrang,
              moTaChiTiet: update.moTaChiTiet,
              ghiChu: update.ghiChu,
              ngayCapNhat: new Date(),
              maNV: dto.phieuKham.maNV,
            },
          })
        }
      }

      if (dto.donThuoc && dto.donThuoc.chiTiet.length > 0) {
        const maDT = this.generateId('DT')
        await tx.donThuoc.create({
          data: {
            maDT,
            maPK,
            loiDan: dto.donThuoc.loiDan,
            ngayHetHan: dto.donThuoc.ngayHetHan ? new Date(dto.donThuoc.ngayHetHan) : null,
          },
        })

        await tx.chiTietDonThuoc.createMany({
          data: dto.donThuoc.chiTiet.map((item) => ({
            maCTDThuoc: this.generateId('CTD'),
            maDT,
            maThuoc: item.maThuoc,
            soLuong: item.soLuong,
            donViTinh: item.donViTinh,
            cachDung: item.cachDung,
            soNgayDung: item.soNgayDung,
            donGia: item.donGia,
          })),
        })
      }

      return tx.phieuKham.findUnique({
        where: { maPK },
        include: {
          chiTietDieuTris: true,
          donThuocs: { include: { chiTietDonThuocs: true } },
          hinhAnhXQuangs: true,
        },
      })
    })
  }

  private generateId(prefix: string) {
    return `${prefix}${randomBytes(4).toString('hex').toUpperCase()}`
  }
}
