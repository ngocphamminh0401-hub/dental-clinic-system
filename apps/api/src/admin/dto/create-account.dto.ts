import { IsString, IsEnum, MinLength, IsOptional } from 'class-validator'
import { VaiTro } from '@prisma/client'

export class CreateAccountDto {
  @IsString()
  tenDangNhap: string

  @IsString()
  @MinLength(6)
  matKhau: string

  @IsEnum(VaiTro)
  vaiTro: VaiTro

  @IsString()
  hoTen: string

  @IsString()
  chucVu: string

  @IsString()
  @IsOptional()
  soDienThoai?: string

  @IsString()
  @IsOptional()
  email?: string
}
