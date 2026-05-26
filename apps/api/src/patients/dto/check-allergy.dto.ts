import { IsString, IsArray, ArrayNotEmpty } from 'class-validator'

export class CheckAllergyDto {
  @IsString()
  maBN: string

  @IsArray()
  @ArrayNotEmpty()
  @IsString({ each: true })
  tenThuocs: string[]
}
