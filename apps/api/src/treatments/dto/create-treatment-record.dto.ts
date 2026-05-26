import {
  IsArray,
  IsDateString,
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Min,
  ValidateNested,
} from 'class-validator'
import { Type } from 'class-transformer'
import { TinhTrangRang, TrangThaiChiTietDieuTri } from '@prisma/client'

export class PhieuKhamDto {
  @IsString()
  maBN!: string

  @IsString()
  maNV!: string

  @IsDateString()
  ngayKham!: string

  @IsOptional()
  @IsString()
  trieuChung?: string

  @IsOptional()
  @IsString()
  chuanDoan?: string

  @IsOptional()
  @IsString()
  keHoachDieuTri?: string

  @IsOptional()
  @IsString()
  luuY?: string

  @IsOptional()
  @IsDateString()
  ngayTaiKham?: string
}

export class ChiTietDieuTriDto {
  @IsString()
  maThuThuat!: string

  @IsOptional()
  @IsString()
  viTriRang?: string

  @IsInt()
  @Min(1)
  soLuong!: number

  @IsInt()
  @Min(0)
  donGia!: number

  @IsOptional()
  @IsInt()
  @Min(0)
  thanhTien?: number

  @IsOptional()
  @IsEnum(TrangThaiChiTietDieuTri)
  trangThai?: TrangThaiChiTietDieuTri

  @IsOptional()
  @IsString()
  ghiChu?: string
}

export class HoSoRangUpdateDto {
  @IsString()
  viTriRang!: string

  @IsEnum(TinhTrangRang)
  tinhTrang!: TinhTrangRang

  @IsOptional()
  @IsString()
  moTaChiTiet?: string

  @IsOptional()
  @IsString()
  ghiChu?: string
}

export class ChiTietDonThuocDto {
  @IsString()
  maThuoc!: string

  @IsInt()
  @Min(1)
  soLuong!: number

  @IsString()
  donViTinh!: string

  @IsOptional()
  @IsString()
  cachDung?: string

  @IsOptional()
  @IsInt()
  @Min(1)
  soNgayDung?: number

  @IsInt()
  @Min(0)
  donGia!: number
}

export class DonThuocDto {
  @IsOptional()
  @IsString()
  loiDan?: string

  @IsOptional()
  @IsDateString()
  ngayHetHan?: string

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ChiTietDonThuocDto)
  chiTiet!: ChiTietDonThuocDto[]
}

export class CreateTreatmentRecordDto {
  @ValidateNested()
  @Type(() => PhieuKhamDto)
  phieuKham!: PhieuKhamDto

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ChiTietDieuTriDto)
  chiTietDieuTri!: ChiTietDieuTriDto[]

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => HoSoRangUpdateDto)
  hoSoRangUpdates!: HoSoRangUpdateDto[]

  @IsOptional()
  @ValidateNested()
  @Type(() => DonThuocDto)
  donThuoc?: DonThuocDto
}
