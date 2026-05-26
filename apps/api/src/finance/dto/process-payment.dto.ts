import { IsEnum, IsNotEmpty, IsNumber, IsOptional, IsString, Min } from 'class-validator'
import { Type } from 'class-transformer'
import { PhuongThucThanhToan } from '@prisma/client'

export class ProcessPaymentDto {
  @IsString()
  @IsNotEmpty()
  maPK: string

  @IsString()
  @IsNotEmpty()
  maNV: string

  @IsNumber()
  @Type(() => Number)
  @Min(0)
  tongTienDichVu: number

  @IsNumber()
  @Type(() => Number)
  @Min(0)
  tongTienThuoc: number

  @IsNumber()
  @Type(() => Number)
  @Min(0)
  @IsOptional()
  giamGia?: number

  @IsString()
  @IsOptional()
  lyDoGiamGia?: string

  @IsNumber()
  @Type(() => Number)
  @Min(0)
  soTienThu: number

  @IsEnum(PhuongThucThanhToan)
  phuongThuc: PhuongThucThanhToan

  @IsString()
  @IsOptional()
  ngayHenTra?: string

  @IsString()
  @IsOptional()
  ghiChu?: string
}
