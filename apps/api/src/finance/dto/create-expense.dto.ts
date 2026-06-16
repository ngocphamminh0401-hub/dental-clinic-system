import { IsEnum, IsNotEmpty, IsNumber, IsOptional, IsString, Min } from 'class-validator'
import { Type } from 'class-transformer'
import { PhuongThucThanhToan } from '@prisma/client'

export class CreateExpenseDto {
  @IsString()
  @IsNotEmpty()
  maKhoanChi: string

  @IsString()
  @IsNotEmpty()
  maNV: string

  @IsNumber()
  @Type(() => Number)
  @Min(0.01)
  soTien: number

  @IsEnum(PhuongThucThanhToan)
  phuongThuc: PhuongThucThanhToan

  @IsString()
  @IsNotEmpty()
  ngay: string

  @IsString()
  @IsOptional()
  hoaDonChungTu?: string

  @IsString()
  @IsOptional()
  ghiChu?: string
}
