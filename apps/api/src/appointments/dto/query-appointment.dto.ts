import { IsDateString, IsOptional, IsString } from 'class-validator'

export class QueryAppointmentDto {
  @IsOptional()
  @IsDateString()
  start?: string

  @IsOptional()
  @IsDateString()
  end?: string

  @IsOptional()
  @IsString()
  maBN?: string
}
