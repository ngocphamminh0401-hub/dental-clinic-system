import { IsString, IsDateString, IsOptional, IsEnum } from 'class-validator'
import { TrangThaiChamCong } from '@prisma/client'

export class CreateAttendanceDto {
  @IsString()
  maNV: string

  @IsDateString()
  ngayChamCong: string

  @IsOptional()
  @IsString()
  gioVao?: string

  @IsOptional()
  @IsString()
  gioRa?: string

  @IsOptional()
  @IsEnum(TrangThaiChamCong)
  trangThai?: TrangThaiChamCong

  @IsOptional()
  @IsString()
  ghiChu?: string
}
