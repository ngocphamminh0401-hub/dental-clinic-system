import { IsDateString, IsEnum, IsOptional, IsString } from 'class-validator'
import { TrangThaiPhieuLabo } from '@prisma/client'

export class UpdateLabOrderStatusDto {
  @IsEnum(TrangThaiPhieuLabo)
  trangThai: TrangThaiPhieuLabo

  @IsString()
  @IsOptional()
  ketQua?: string

  @IsString()
  @IsOptional()
  maBaoHanh?: string

  @IsDateString()
  @IsOptional()
  ngayNhanThuc?: string
}
