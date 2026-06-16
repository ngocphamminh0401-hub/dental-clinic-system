import {
  IsArray,
  IsDateString,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  Min,
} from 'class-validator'
import { Type } from 'class-transformer'

export class CreateLabOrderDto {
  @IsString()
  @IsNotEmpty()
  maPK: string

  @IsString()
  @IsNotEmpty()
  maNCC: string

  @IsString()
  @IsNotEmpty()
  maNV: string

  @IsString()
  @IsNotEmpty()
  loaiPhucHinh: string

  @IsArray()
  @IsString({ each: true })
  @IsOptional()
  viTriRang?: string[]

  @IsString()
  @IsOptional()
  chatLieu?: string

  @IsString()
  @IsOptional()
  mauSac?: string

  @IsString()
  @IsOptional()
  yeuCauKyThuat?: string

  @IsDateString()
  ngayGui: string

  @IsDateString()
  @IsOptional()
  ngayGiaoHen?: string

  @IsNumber()
  @Type(() => Number)
  @Min(0)
  chiPhiLabo: number
}
