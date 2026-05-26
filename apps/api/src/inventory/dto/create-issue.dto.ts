import {
  IsArray,
  IsEnum,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  Min,
  ValidateNested,
} from 'class-validator'
import { Type } from 'class-transformer'
import { LyDoXuatKho } from '@prisma/client'

export class ChiTietXuatDto {
  @IsString()
  @IsNotEmpty()
  maVT: string

  @IsNumber()
  @Type(() => Number)
  @Min(1)
  soLuong: number

  @IsNumber()
  @Type(() => Number)
  @Min(0)
  donGia: number

  @IsString()
  @IsOptional()
  ghiChu?: string
}

export class CreateIssueDto {
  @IsString()
  @IsNotEmpty()
  maNV: string

  @IsString()
  @IsOptional()
  maPK?: string

  @IsString()
  @IsOptional()
  ngayXuat?: string

  @IsEnum(LyDoXuatKho)
  lyDo: LyDoXuatKho

  @IsString()
  @IsOptional()
  ghiChu?: string

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ChiTietXuatDto)
  chiTiet: ChiTietXuatDto[]
}
