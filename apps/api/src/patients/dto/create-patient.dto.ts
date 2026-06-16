import {
  IsString,
  IsOptional,
  IsEnum,
  IsDateString,
  IsEmail,
  MaxLength,
  MinLength,
  Matches,
  ValidateNested,
} from 'class-validator'
import { Type } from 'class-transformer'

export enum GioiTinh {
  Nam = 'Nam',
  Nu = 'Nu',
  Khac = 'Khac',
}

export class CreateTienSuBenhDto {
  @IsOptional()
  @IsString()
  @MaxLength(100)
  loaiBenh?: string

  @IsOptional()
  @IsString()
  moTa?: string

  @IsOptional()
  @IsString()
  diUng?: string

  @IsOptional()
  @IsString()
  dangDieuTri?: string

  @IsOptional()
  @IsString()
  thuocDangDung?: string
}

export class CreatePatientDto {
  @IsString()
  @MinLength(2)
  @MaxLength(100)
  hoTen: string

  @IsOptional()
  @IsDateString()
  ngaySinh?: string

  @IsEnum(GioiTinh)
  gioiTinh: GioiTinh

  @IsOptional()
  @IsString()
  @MaxLength(255)
  diaChi?: string

  @IsOptional()
  @IsString()
  @Matches(/^(0[3|5|7|8|9])+([0-9]{8})\b$/, { message: 'Số điện thoại không hợp lệ' })
  soDienThoai?: string

  @IsOptional()
  @IsEmail({}, { message: 'Email không hợp lệ' })
  @MaxLength(100)
  email?: string

  @IsOptional()
  @IsString()
  @MaxLength(100)
  ngheNghiep?: string

  @IsOptional()
  @IsString()
  @MaxLength(100)
  nguoiLienHe?: string

  @IsOptional()
  @IsString()
  @MaxLength(15)
  sdtNguoiLienHe?: string

  @IsOptional()
  @IsString()
  maTK?: string

  @IsOptional()
  @ValidateNested()
  @Type(() => CreateTienSuBenhDto)
  tienSuBenh?: CreateTienSuBenhDto
}
