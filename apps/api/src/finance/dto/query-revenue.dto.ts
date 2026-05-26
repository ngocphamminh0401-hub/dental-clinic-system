import { IsIn, IsOptional, IsString } from 'class-validator'

export class QueryRevenueDto {
  @IsString()
  @IsOptional()
  tuNgay?: string

  @IsString()
  @IsOptional()
  denNgay?: string

  @IsIn(['ngay', 'thang', 'maNV'])
  @IsOptional()
  theo?: 'ngay' | 'thang' | 'maNV'
}
