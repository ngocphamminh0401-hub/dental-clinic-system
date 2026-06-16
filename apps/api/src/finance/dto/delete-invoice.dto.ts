import { IsNotEmpty, IsString } from 'class-validator'

export class DeleteInvoiceDto {
  @IsString()
  @IsNotEmpty()
  lyDo: string

  @IsString()
  @IsNotEmpty()
  maPin: string
}
