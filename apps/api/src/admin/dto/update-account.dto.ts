import { IsOptional, IsBoolean, IsString } from 'class-validator'
import { Type } from 'class-transformer'

export class UpdateAccountDto {
  @IsOptional()
  @IsBoolean()
  @Type(() => Boolean)
  trangThai?: boolean

  @IsOptional()
  @IsString()
  matKhau?: string

  @IsOptional()
  @IsString()
  hoTen?: string

  @IsOptional()
  @IsString()
  chucVu?: string

  @IsOptional()
  @IsString()
  soDienThoai?: string
}
