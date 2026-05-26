import { IsOptional, IsString, IsNumber, Min, Max } from 'class-validator'
import { Type } from 'class-transformer'

export class UpdateEmployeeDto {
  @IsOptional()
  @IsString()
  hoTen?: string

  @IsOptional()
  @IsString()
  chucVu?: string

  @IsOptional()
  @IsString()
  soDienThoai?: string

  @IsOptional()
  @IsString()
  email?: string

  @IsOptional()
  @IsString()
  diaChi?: string

  @IsOptional()
  @IsNumber()
  @Min(0)
  @Type(() => Number)
  luongCoBan?: number

  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(100)
  @Type(() => Number)
  phanTramHoaHong?: number
}
