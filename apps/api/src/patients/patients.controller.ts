import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Param,
  Body,
  Query,
  HttpCode,
  HttpStatus,
  BadRequestException,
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

  @Delete(':maBN')
  @HttpCode(HttpStatus.NO_CONTENT)
  async remove(@Param('maBN') maBN: string) {
    try {
      await this.svc.remove(maBN)
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : ''
      if (msg.startsWith('CANNOT_DELETE:')) {
        const count = msg.split(':')[1]
        throw new BadRequestException(
          `Không thể xóa: bệnh nhân có ${count} phiếu khám trong hệ thống.`,
        )
      }
      throw err
    }
  }
}
