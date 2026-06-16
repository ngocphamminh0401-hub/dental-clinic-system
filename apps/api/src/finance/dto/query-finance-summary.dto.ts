import { IsOptional, IsString } from 'class-validator'

export class QueryFinanceSummaryDto {
  @IsString()
  @IsOptional()
  tuNgay?: string

  @IsString()
  @IsOptional()
  denNgay?: string
}
