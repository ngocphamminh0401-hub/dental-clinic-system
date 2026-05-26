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
import { TrangThaiCongNo, TrangThaiThanhToan } from '@prisma/client'
import { CollectDebtDto } from './dto/collect-debt.dto'
import { ProcessPaymentDto } from './dto/process-payment.dto'
import { QueryRevenueDto } from './dto/query-revenue.dto'
import { FinanceService } from './finance.service'

@Controller()
export class FinanceController {
  constructor(private readonly svc: FinanceService) {}

  @Get('invoices/generate/:maPK')
  generateDraft(@Param('maPK') maPK: string) {
    return this.svc.generateDraftInvoice(maPK)
  }

  @Get('invoices')
  listInvoices(
    @Query('page') page?: string,
    @Query('limit') limit?: string,
    @Query('trangThai') trangThai?: TrangThaiThanhToan,
    @Query('tuNgay') tuNgay?: string,
    @Query('denNgay') denNgay?: string,
  ) {
    return this.svc.listInvoices({
      page: page ? +page : 1,
      limit: limit ? +limit : 20,
      trangThai,
      tuNgay,
      denNgay,
    })
  }

  @Get('invoices/:maTT')
  getInvoice(@Param('maTT') maTT: string) {
    return this.svc.getInvoice(maTT)
  }

  @Post('payments')
  @HttpCode(HttpStatus.CREATED)
  createInvoice(@Body() dto: ProcessPaymentDto) {
    return this.svc.createInvoice(dto)
  }

  @Post('payments/:maTT/collect')
  @HttpCode(HttpStatus.OK)
  collectPayment(@Param('maTT') maTT: string, @Body() dto: CollectDebtDto) {
    return this.svc.collectPayment(maTT, dto)
  }

  @Get('debts')
  listDebts(
    @Query('trangThai') trangThai?: TrangThaiCongNo,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ) {
    return this.svc.listDebts({
      trangThai,
      page: page ? +page : 1,
      limit: limit ? +limit : 20,
    })
  }

  @Get('reports/revenue')
  getRevenueReport(@Query() query: QueryRevenueDto) {
    return this.svc.getRevenueReport(query)
  }
}
