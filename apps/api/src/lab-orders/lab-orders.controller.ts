import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Post,
  Put,
  Query,
} from '@nestjs/common'
import { CreateLabOrderDto } from './dto/create-lab-order.dto'
import { QueryLabOrderDto } from './dto/query-lab-order.dto'
import { UpdateLabOrderStatusDto } from './dto/update-lab-order-status.dto'
import { LabOrdersService } from './lab-orders.service'

@Controller('lab-orders')
export class LabOrdersController {
  constructor(private readonly svc: LabOrdersService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  create(@Body() dto: CreateLabOrderDto) {
    return this.svc.create(dto)
  }

  @Get()
  findAll(@Query() query: QueryLabOrderDto) {
    return this.svc.findAll(query)
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.svc.findOne(id)
  }

  @Put(':id/status')
  updateStatus(@Param('id') id: string, @Body() dto: UpdateLabOrderStatusDto) {
    return this.svc.updateStatus(id, dto)
  }
}
