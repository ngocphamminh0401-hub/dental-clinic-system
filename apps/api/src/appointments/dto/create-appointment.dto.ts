import { IsDateString, IsEnum, IsInt, IsOptional, IsString, Min } from 'class-validator'
import { TrangThaiLichHen } from '@prisma/client'

export class CreateAppointmentDto {
  @IsString()
  maBN!: string

  @IsString()
  maNV!: string

  @IsDateString()
  ngayGio!: string

  @IsOptional()
  @IsString()
  loaiDichVu?: string

  @IsOptional()
  @IsString()
  trieuChung?: string

  @IsOptional()
  @IsString()
  ghiChu?: string

  @IsInt()
  @Min(5)
  thoiGianDuKien!: number

  @IsEnum(TrangThaiLichHen)
  trangThai!: TrangThaiLichHen
}
