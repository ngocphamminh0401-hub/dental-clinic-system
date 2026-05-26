import { IsArray, IsDateString, IsEnum, IsOptional, IsString, ValidateNested } from 'class-validator'
import { Type } from 'class-transformer'
import { CaLamViec } from '@prisma/client'

class ScheduleItemDto {
  @IsString()
  maNV: string

  @IsDateString()
  ngayLamViec: string

  @IsEnum(CaLamViec)
  caLamViec: CaLamViec

  @IsOptional()
  @IsString()
  ghiChu?: string
}

export class BulkCreateScheduleDto {
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ScheduleItemDto)
  schedules: ScheduleItemDto[]
}
