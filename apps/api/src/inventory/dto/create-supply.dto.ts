import { IsNotEmpty, IsNumber, IsOptional, IsString, Min } from 'class-validator'
import { Type } from 'class-transformer'

export class CreateSupplyDto {
  @IsString()
  @IsNotEmpty()
  maVT: string

  @IsString()
  @IsNotEmpty()
  tenVT: string

  @IsString()
  @IsNotEmpty()
  donViTinh: string

  @IsNumber()
  @Type(() => Number)
  @Min(0)
  tonToiThieu: number

  @IsNumber()
  @Type(() => Number)
  @Min(0)
  giaNhap: number

  @IsString()
  @IsOptional()
  maNhom?: string

  @IsString()
  @IsOptional()
  maNCC?: string

  @IsString()
  @IsOptional()
  viTriLuu?: string
}
