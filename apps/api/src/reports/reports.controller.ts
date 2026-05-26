import { Controller, Get, Query, Res } from '@nestjs/common'
import { Response } from 'express'
import { ReportsService } from './reports.service'

function parseDate(s: string | undefined, fallback: Date): Date {
  if (!s) return fallback
  const d = new Date(s)
  return isNaN(d.getTime()) ? fallback : d
}

@Controller('reports')
export class ReportsController {
  constructor(private svc: ReportsService) {}

  @Get('revenue')
  getRevenue(
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
  ) {
    const now = new Date()
    const start = parseDate(startDate, new Date(now.getFullYear(), now.getMonth(), 1))
    const end = parseDate(endDate, now)
    return this.svc.getRevenue(start, end)
  }

  @Get('patients')
  getPatients(
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
  ) {
    const now = new Date()
    const start = parseDate(startDate, new Date(now.getFullYear(), now.getMonth(), 1))
    const end = parseDate(endDate, now)
    return this.svc.getPatients(start, end)
  }

  @Get('materials')
  getMaterials(
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
  ) {
    const now = new Date()
    const start = parseDate(startDate, new Date(now.getFullYear(), now.getMonth(), 1))
    const end = parseDate(endDate, now)
    return this.svc.getMaterials(start, end)
  }

  @Get('export/excel')
  async exportExcel(
    @Query('startDate') startDate: string | undefined,
    @Query('endDate') endDate: string | undefined,
    @Res() res: Response,
  ) {
    const now = new Date()
    const start = parseDate(startDate, new Date(now.getFullYear(), now.getMonth(), 1))
    const end = parseDate(endDate, now)
    await this.svc.exportExcel(start, end, res)
  }

  @Get('export/pdf')
  async exportPdf(
    @Query('startDate') startDate: string | undefined,
    @Query('endDate') endDate: string | undefined,
    @Res() res: Response,
  ) {
    const now = new Date()
    const start = parseDate(startDate, new Date(now.getFullYear(), now.getMonth(), 1))
    const end = parseDate(endDate, now)
    await this.svc.exportPdf(start, end, res)
  }
}
