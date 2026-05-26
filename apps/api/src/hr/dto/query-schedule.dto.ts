import { IsDateString, IsOptional, IsString } from 'class-validator'

export class QueryScheduleDto {
  @IsDateString()
  tuNgay: string

  @IsDateString()
  denNgay: string

  @IsOptional()
  @IsString()
  maNV?: string
}
