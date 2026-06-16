import { IsOptional, IsString } from 'class-validator'

export class QueryExpenseDto {
  @IsString()
  @IsOptional()
  maKhoanChi?: string

  @IsString()
  @IsOptional()
  tuNgay?: string

  @IsString()
  @IsOptional()
  denNgay?: string

  @IsString()
  @IsOptional()
  page?: string

  @IsString()
  @IsOptional()
  limit?: string
}
