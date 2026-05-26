import { IsOptional, IsNumber, IsString, Min } from 'class-validator'
import { Type } from 'class-transformer'

export class UpdateServiceDto {
  @IsOptional()
  @IsString()
  tenThuThuat?: string

  @IsOptional()
  @IsString()
  nhom?: string

  @IsOptional()
  @IsNumber()
  @Min(0)
  @Type(() => Number)
  giaDichVu?: number

  @IsOptional()
  @IsNumber()
  @Min(1)
  @Type(() => Number)
  thoiGianThucHien?: number

  @IsOptional()
  @IsString()
  moTa?: string

  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  trangThai?: number
}
