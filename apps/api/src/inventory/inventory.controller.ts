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
import { PhuongThucThanhToan } from '@prisma/client'
import { IsEnum, IsNotEmpty, IsNumber, IsOptional, IsString, Min } from 'class-validator'
import { Type } from 'class-transformer'
import { CreateIssueDto } from './dto/create-issue.dto'
import { CreateReceiptDto } from './dto/create-receipt.dto'
import { CreateSupplyDto } from './dto/create-supply.dto'
import { QuerySupplyDto } from './dto/query-supply.dto'
import { InventoryService } from './inventory.service'

class PayDebtDto {
  @IsNumber()
  @Type(() => Number)
  @Min(1)
  soTien: number

  @IsEnum(PhuongThucThanhToan)
  phuongThuc: PhuongThucThanhToan

  @IsString()
  @IsNotEmpty()
  maNV: string

  @IsString()
  @IsOptional()
  ghiChu?: string
}

@Controller('inventory')
export class InventoryController {
  constructor(private readonly svc: InventoryService) {}

  @Get('stats')
  getStats() {
    return this.svc.getStats()
  }

  @Get('stats/monthly')
  getMonthlyStats(@Query('period') period?: '30d' | 'quarter' | 'year') {
    return this.svc.getMonthlyStats(period ?? 'year')
  }

  @Get('stats/by-group')
  getGroupStats() {
    return this.svc.getGroupStats()
  }

  @Get('stats/top5')
  getTop5Supplies(@Query('period') period?: '30d' | 'quarter' | 'year') {
    return this.svc.getTop5Supplies(period ?? '30d')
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

  @Post('supplies')
  @HttpCode(HttpStatus.CREATED)
  createSupply(@Body() dto: CreateSupplyDto) {
    return this.svc.createSupply(dto)
  }

  @Get('supplies/:maVT')
  getSupplyStock(@Param('maVT') maVT: string) {
    return this.svc.getSupplyStock(maVT)
  }

  @Get('suppliers')
  listSuppliers(@Query('loai') loai?: 'VatTu' | 'Labo') {
    return this.svc.listSuppliers(loai)
  }

  @Post('suppliers/:maNCC/pay-debt')
  @HttpCode(HttpStatus.OK)
  paySupplierDebt(@Param('maNCC') maNCC: string, @Body() dto: PayDebtDto) {
    return this.svc.paySupplierDebt(
      maNCC,
      dto.soTien,
      dto.phuongThuc,
      dto.maNV,
      dto.ghiChu,
    )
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
