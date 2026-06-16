import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  Query,
} from '@nestjs/common'
import { AppointmentsService } from './appointments.service'
import { CreateAppointmentDto } from './dto/create-appointment.dto'
import { UpdateAppointmentDto } from './dto/update-appointment.dto'
import { QueryAppointmentDto } from './dto/query-appointment.dto'

@Controller('appointments')
export class AppointmentsController {
  constructor(private readonly svc: AppointmentsService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  create(@Body() dto: CreateAppointmentDto) {
    return this.svc.create(dto)
  }

  @Get()
  findAll(@Query() query: QueryAppointmentDto) {
    return this.svc.findAll(query)
  }

  @Get('doctors')
  listDoctors() {
    return this.svc.listDoctors()
  }

  @Get(':maLH')
  findOne(@Param('maLH') maLH: string) {
    return this.svc.findOne(maLH)
  }

  @Patch(':maLH')
  update(@Param('maLH') maLH: string, @Body() dto: UpdateAppointmentDto) {
    return this.svc.update(maLH, dto)
  }

  @Post(':maLH/confirm')
  confirm(@Param('maLH') maLH: string, @Body() body: { ghiChu?: string }) {
    return this.svc.confirm(maLH, body.ghiChu)
  }

  @Post(':maLH/remind')
  @HttpCode(HttpStatus.OK)
  remind(@Param('maLH') maLH: string) {
    return this.svc.remind(maLH)
  }

  @Delete(':maLH')
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@Param('maLH') maLH: string) {
    return this.svc.remove(maLH)
  }
}
