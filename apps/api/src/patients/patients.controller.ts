import {
  Controller,
  Get,
  Post,
  Patch,
  Param,
  Body,
  Query,
  HttpCode,
  HttpStatus,
} from '@nestjs/common'
import { PatientsService } from './patients.service'
import { CreatePatientDto } from './dto/create-patient.dto'
import { UpdatePatientDto } from './dto/update-patient.dto'
import { QueryPatientDto } from './dto/query-patient.dto'
import { CheckAllergyDto } from './dto/check-allergy.dto'

@Controller('patients')
export class PatientsController {
  constructor(private readonly svc: PatientsService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  create(@Body() dto: CreatePatientDto) {
    return this.svc.create(dto)
  }

  @Get()
  search(@Query() query: QueryPatientDto) {
    return this.svc.search(query)
  }

  // Phải đặt trước :maBN để tránh conflict routing
  @Post('check-allergy')
  @HttpCode(HttpStatus.OK)
  checkAllergy(@Body() dto: CheckAllergyDto) {
    return this.svc.checkAllergy(dto)
  }

  @Get(':maBN')
  findOne(@Param('maBN') maBN: string) {
    return this.svc.findOne(maBN)
  }

  @Get(':maBN/dental-chart')
  getDentalChart(@Param('maBN') maBN: string) {
    return this.svc.getDentalChart(maBN)
  }

  @Patch(':maBN')
  update(@Param('maBN') maBN: string, @Body() dto: UpdatePatientDto) {
    return this.svc.update(maBN, dto)
  }
}
