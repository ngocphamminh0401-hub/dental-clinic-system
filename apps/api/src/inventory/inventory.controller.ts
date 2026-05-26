import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Post,
  Query,
} from '@nestjs/common'
import { CreateIssueDto } from './dto/create-issue.dto'
import { CreateReceiptDto } from './dto/create-receipt.dto'
import { QuerySupplyDto } from './dto/query-supply.dto'
import { InventoryService } from './inventory.service'

@Controller('inventory')
export class InventoryController {
  constructor(private readonly svc: InventoryService) {}

  @Get('stats')
  getStats() {
    return this.svc.getStats()
  }

  @Get('alerts/low-stock')
  getLowStock() {
    return this.svc.getLowStockAlerts()
  }

  @Get('alerts/expiring')
  getExpiring(@Query('days') days?: string) {
    return this.svc.getExpiringAlerts(days ? +days : 30)
  }

  @Get('supplies')
  listSupplies(@Query() query: QuerySupplyDto) {
    return this.svc.listSupplies(query)
  }

  @Get('suppliers')
  listSuppliers() {
    return this.svc.listSuppliers()
  }

  @Get('receipts')
  listReceipts(@Query('page') page?: string, @Query('limit') limit?: string) {
    return this.svc.listReceipts({ page: page ? +page : 1, limit: limit ? +limit : 20 })
  }

  @Get('receipts/:maNK')
  getReceipt(@Param('maNK') maNK: string) {
    return this.svc.getReceipt(maNK)
  }

  @Post('receipts')
  @HttpCode(HttpStatus.CREATED)
  createReceipt(@Body() dto: CreateReceiptDto) {
    return this.svc.createReceipt(dto)
  }

  @Get('issues')
  listIssues(@Query('page') page?: string, @Query('limit') limit?: string) {
    return this.svc.listIssues({ page: page ? +page : 1, limit: limit ? +limit : 20 })
  }

  @Get('issues/:maXK')
  getIssue(@Param('maXK') maXK: string) {
    return this.svc.getIssue(maXK)
  }

  @Post('issues')
  @HttpCode(HttpStatus.CREATED)
  createIssue(@Body() dto: CreateIssueDto) {
    return this.svc.createIssue(dto)
  }
}
