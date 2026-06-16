import { IsEnum, IsNumber, IsOptional, IsString, Min } from 'class-validator'
import { Type } from 'class-transformer'
import { PhuongThucThanhToan } from '@prisma/client'

export class UpdateInvoiceDto {
  @IsNumber()
  @Type(() => Number)
  @Min(0)
  @IsOptional()
  tongTienDichVu?: number

  @IsNumber()
  @Type(() => Number)
  @Min(0)
  @IsOptional()
  tongTienThuoc?: number

  @IsNumber()
  @Type(() => Number)
  @Min(0)
  @IsOptional()
  giamGia?: number

  @IsString()
  @IsOptional()
  lyDoGiamGia?: string

  @IsEnum(PhuongThucThanhToan)
  @IsOptional()
  phuongThuc?: PhuongThucThanhToan

  @IsString()
  @IsOptional()
  ngayHenTra?: string

  @IsString()
  @IsOptional()
  ghiChu?: string
}
