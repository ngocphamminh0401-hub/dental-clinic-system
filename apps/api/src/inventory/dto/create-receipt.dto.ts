import {
  IsArray,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  Min,
  ValidateNested,
} from 'class-validator'
import { Type } from 'class-transformer'

export class ChiTietNhapDto {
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
  hanSuDung?: string
}

export class CreateReceiptDto {
  @IsString()
  @IsNotEmpty()
  maNV: string

  @IsString()
  @IsOptional()
  maNCC?: string

  @IsString()
  @IsOptional()
  ngayNhap?: string

  @IsString()
  @IsOptional()
  soHoaDon?: string

  @IsString()
  @IsOptional()
  ghiChu?: string

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ChiTietNhapDto)
  chiTiet: ChiTietNhapDto[]
}
