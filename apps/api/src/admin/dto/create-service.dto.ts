import { IsString, IsNumber, IsOptional, Min } from 'class-validator'
import { Type } from 'class-transformer'

export class CreateServiceDto {
  @IsString()
  tenThuThuat: string

  @IsOptional()
  @IsString()
  nhom?: string

  @IsNumber()
  @Min(0)
  @Type(() => Number)
  giaDichVu: number

  @IsOptional()
  @IsNumber()
  @Min(1)
  @Type(() => Number)
  thoiGianThucHien?: number

  @IsOptional()
  @IsString()
  moTa?: string
}
