import { IsOptional, IsString, IsInt, Min, Max } from 'class-validator'
import { Type } from 'class-transformer'

export class QueryPatientDto {
  @IsOptional()
  @IsString()
  q?: string

  @IsOptional()
  @IsString()
  hoTen?: string

  @IsOptional()
  @IsString()
  soDienThoai?: string

  @IsOptional()
  @IsString()
  maBN?: string

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page?: number = 1

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  limit?: number = 20
}
