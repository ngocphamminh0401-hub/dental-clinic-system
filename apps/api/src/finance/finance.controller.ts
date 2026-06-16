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
import { TrangThaiCongNo, TrangThaiThanhToan } from '@prisma/client'
import { CollectDebtDto } from './dto/collect-debt.dto'
import { CreateExpenseDto } from './dto/create-expense.dto'
import { DeleteInvoiceDto } from './dto/delete-invoice.dto'
import { ProcessPaymentDto } from './dto/process-payment.dto'
import { QueryExpenseDto } from './dto/query-expense.dto'
import { QueryFinanceSummaryDto } from './dto/query-finance-summary.dto'
import { QueryRevenueDto } from './dto/query-revenue.dto'
import { UpdateExpenseDto } from './dto/update-expense.dto'
import { UpdateInvoiceDto } from './dto/update-invoice.dto'
import { FinanceService } from './finance.service'

@Controller()
export class FinanceController {
  constructor(private readonly svc: FinanceService) {}

  @Get('invoices/generate/:maPK')
  generateDraft(@Param('maPK') maPK: string) {
    return this.svc.generateDraftInvoice(maPK)
  }

  @Get('invoices/unbilled-treatments/:maBN')
  listUnbilledTreatments(@Param('maBN') maBN: string) {
    return this.svc.listUnbilledTreatments(maBN)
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

  @Patch('invoices/:maTT')
  updateInvoice(@Param('maTT') maTT: string, @Body() dto: UpdateInvoiceDto) {
    return this.svc.updateInvoice(maTT, dto)
  }

  @Delete('invoices/:maTT')
  @HttpCode(HttpStatus.NO_CONTENT)
  deleteInvoice(@Param('maTT') maTT: string, @Body() dto: DeleteInvoiceDto) {
    return this.svc.deleteInvoice(maTT, dto)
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

  @Get('reports/finance-summary')
  getFinanceSummary(@Query() query: QueryFinanceSummaryDto) {
    return this.svc.getFinanceSummary(query)
  }

  @Get('expense-categories')
  listExpenseCategories() {
    return this.svc.listExpenseCategories()
  }

  @Get('expenses')
  listExpenses(@Query() query: QueryExpenseDto) {
    return this.svc.listExpenses({
      page: query.page ? +query.page : 1,
      limit: query.limit ? +query.limit : 20,
      maKhoanChi: query.maKhoanChi,
      tuNgay: query.tuNgay,
      denNgay: query.denNgay,
    })
  }

  @Post('expenses')
  @HttpCode(HttpStatus.CREATED)
  createExpense(@Body() dto: CreateExpenseDto) {
    return this.svc.createExpense(dto)
  }

  @Patch('expenses/:maKC')
  updateExpense(@Param('maKC') maKC: string, @Body() dto: UpdateExpenseDto) {
    return this.svc.updateExpense(+maKC, dto)
  }

  @Delete('expenses/:maKC')
  @HttpCode(HttpStatus.NO_CONTENT)
  deleteExpense(@Param('maKC') maKC: string) {
    return this.svc.deleteExpense(+maKC)
  }
}
