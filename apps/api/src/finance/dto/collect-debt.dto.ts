import { IsEnum, IsNotEmpty, IsNumber, IsOptional, IsString, Min } from 'class-validator'
import { Type } from 'class-transformer'
import { PhuongThucThanhToan } from '@prisma/client'

export class CollectDebtDto {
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
  @IsOptional()
  ngay?: string

  @IsString()
  @IsOptional()
  ghiChu?: string
}
