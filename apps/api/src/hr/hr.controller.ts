import {
  Controller, Get, Post, Patch, Delete, Body, Param, Query,
} from '@nestjs/common'
import { HrService } from './hr.service'
import { UpdateEmployeeDto } from './dto/update-employee.dto'
import { BulkCreateScheduleDto } from './dto/bulk-create-schedule.dto'
import { QueryScheduleDto } from './dto/query-schedule.dto'
import { CreateLeaveDto } from './dto/create-leave.dto'
import { ApproveLeaveDto } from './dto/approve-leave.dto'
import { CreateAttendanceDto } from './dto/create-attendance.dto'
import { TrangThaiDuyetPhep } from '@prisma/client'

@Controller('hr')
export class HrController {
  constructor(private hrService: HrService) {}

  // ─── Employees ─────────────────────────────────────────────────────────────
  @Get('employees')
  listEmployees(
    @Query('q') q?: string,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ) {
    return this.hrService.listEmployees({ q, page: page ? Number(page) : 1, limit: limit ? Number(limit) : 20 })
  }

  @Get('employees/:maNV')
  getEmployee(@Param('maNV') maNV: string) { return this.hrService.getEmployee(maNV) }

  @Patch('employees/:maNV')
  updateEmployee(@Param('maNV') maNV: string, @Body() dto: UpdateEmployeeDto) {
    return this.hrService.updateEmployee(maNV, dto)
  }

  // ─── Performance & Payroll ─────────────────────────────────────────────────
  @Get('performance/:maNV')
  getPerformance(
    @Param('maNV') maNV: string,
    @Query('thang') thang?: string,
    @Query('nam') nam?: string,
  ) {
    const now = new Date()
    return this.hrService.getPerformance(
      maNV,
      thang ? Number(thang) : now.getMonth() + 1,
      nam ? Number(nam) : now.getFullYear(),
    )
  }

  @Get('payroll')
  getPayrollPreview(@Query('thang') thang?: string, @Query('nam') nam?: string) {
    const now = new Date()
    return this.hrService.getPayrollPreview(
      thang ? Number(thang) : now.getMonth() + 1,
      nam ? Number(nam) : now.getFullYear(),
    )
  }

  // ─── Schedules ─────────────────────────────────────────────────────────────
  @Get('schedules')
  getSchedules(@Query() dto: QueryScheduleDto) { return this.hrService.getSchedules(dto) }

  @Post('schedules/bulk-create')
  bulkCreateSchedules(@Body() dto: BulkCreateScheduleDto) { return this.hrService.bulkCreateSchedules(dto) }

  @Delete('schedules/:maLich')
  deleteSchedule(@Param('maLich') maLich: string) { return this.hrService.deleteSchedule(maLich) }

  // ─── Attendance ────────────────────────────────────────────────────────────
  @Get('attendance')
  listAttendance(
    @Query('maNV') maNV?: string,
    @Query('thang') thang?: string,
    @Query('nam') nam?: string,
    @Query('page') page?: string,
  ) {
    return this.hrService.listAttendance({
      maNV,
      thang: thang ? Number(thang) : undefined,
      nam: nam ? Number(nam) : undefined,
      page: page ? Number(page) : 1,
    })
  }

  @Post('attendance')
  createAttendance(@Body() dto: CreateAttendanceDto) { return this.hrService.createAttendance(dto) }

  // ─── Leaves ────────────────────────────────────────────────────────────────
  @Get('leaves')
  listLeaves(
    @Query('maNV') maNV?: string,
    @Query('trangThaiDuyet') trangThaiDuyet?: string,
    @Query('page') page?: string,
  ) {
    return this.hrService.listLeaves({
      maNV,
      trangThaiDuyet: trangThaiDuyet as TrangThaiDuyetPhep | undefined,
      page: page ? Number(page) : 1,
    })
  }

  @Post('leaves')
  createLeave(@Body() dto: CreateLeaveDto) { return this.hrService.createLeave(dto) }

  @Patch('leaves/:maNP/approve')
  approveLeave(@Param('maNP') maNP: string, @Body() dto: ApproveLeaveDto) {
    return this.hrService.approveLeave(maNP, dto)
  }
}
