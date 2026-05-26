import { IsOptional, IsString, IsDateString, IsInt, Min, IsIn } from 'class-validator'
import { Type } from 'class-transformer'

export class QueryLogDto {
  @IsOptional()
  @IsString()
  maTK?: string

  @IsOptional()
  @IsDateString()
  tuNgay?: string

  @IsOptional()
  @IsDateString()
  denNgay?: string

  @IsOptional()
  @IsIn(['CREATE', 'UPDATE', 'DELETE', 'LOGIN'])
  action?: string

  @IsOptional()
  @IsString()
  entity?: string

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page?: number = 1

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  limit?: number = 30
}
