import { IsEnum, IsOptional, IsString } from 'class-validator'
import { TrangThaiPhieuLabo } from '@prisma/client'

export class QueryLabOrderDto {
  @IsEnum(TrangThaiPhieuLabo)
  @IsOptional()
  trangThai?: TrangThaiPhieuLabo

  @IsString()
  @IsOptional()
  maNV?: string

  @IsString()
  @IsOptional()
  ngayGiaoHen?: string

  @IsString()
  @IsOptional()
  page?: string

  @IsString()
  @IsOptional()
  limit?: string
}
