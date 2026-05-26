import { IsString, IsEnum, IsDateString, IsOptional } from 'class-validator'
import { LoaiPhep } from '@prisma/client'

export class CreateLeaveDto {
  @IsString()
  maNV: string

  @IsEnum(LoaiPhep)
  loaiPhep: LoaiPhep

  @IsDateString()
  tuNgay: string

  @IsDateString()
  denNgay: string

  @IsOptional()
  @IsString()
  lyDo?: string
}
