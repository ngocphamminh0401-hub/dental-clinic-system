import { IsDateString, IsOptional } from 'class-validator'

export class QueryAppointmentDto {
  @IsOptional()
  @IsDateString()
  start?: string

  @IsOptional()
  @IsDateString()
  end?: string
}
