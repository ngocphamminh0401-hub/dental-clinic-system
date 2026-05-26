import { IsIn, IsOptional, IsString } from 'class-validator'

export class QuerySupplyDto {
  @IsString()
  @IsOptional()
  q?: string

  @IsString()
  @IsOptional()
  maNhom?: string

  @IsIn(['true', 'false'])
  @IsOptional()
  lowStock?: string

  @IsString()
  @IsOptional()
  page?: string

  @IsString()
  @IsOptional()
  limit?: string

  @IsIn(['tenVT', 'tonKho', 'giaNhap', 'hanSuDung'])
  @IsOptional()
  sortBy?: string

  @IsIn(['asc', 'desc'])
  @IsOptional()
  sortDir?: 'asc' | 'desc'
}
