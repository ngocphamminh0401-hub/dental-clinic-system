import { IsArray, ValidateNested, IsString, IsBoolean } from 'class-validator'
import { Type } from 'class-transformer'

class PermissionItemDto {
  @IsString()
  tenChucNang: string

  @IsBoolean()
  quyenXem: boolean

  @IsBoolean()
  quyenThem: boolean

  @IsBoolean()
  quyenSua: boolean

  @IsBoolean()
  quyenXoa: boolean
}

export class UpdatePermissionsDto {
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => PermissionItemDto)
  permissions: PermissionItemDto[]
}
