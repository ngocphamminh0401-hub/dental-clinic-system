import {
  Controller, Get, Post, Patch, Put, Body, Param, Query, UseGuards,
} from '@nestjs/common'
import { AdminService } from './admin.service'
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard'
import { RolesGuard } from '../auth/guards/roles.guard'
import { Roles } from '../auth/decorators/roles.decorator'
import { CreateAccountDto } from './dto/create-account.dto'
import { UpdateAccountDto } from './dto/update-account.dto'
import { UpdatePermissionsDto } from './dto/update-permissions.dto'
import { CreateServiceDto } from './dto/create-service.dto'
import { UpdateServiceDto } from './dto/update-service.dto'
import { QueryLogDto } from './dto/query-log.dto'

@Controller('admin')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('admin')
export class AdminController {
  constructor(private adminService: AdminService) {}

  // ─── Accounts ─────────────────────────────────────────────────────────────
  @Get('accounts')
  listAccounts() { return this.adminService.listAccounts() }

  @Post('accounts')
  createAccount(@Body() dto: CreateAccountDto) { return this.adminService.createAccount(dto) }

  @Patch('accounts/:maTK')
  updateAccount(@Param('maTK') maTK: string, @Body() dto: UpdateAccountDto) {
    return this.adminService.updateAccount(maTK, dto)
  }

  // ─── Permissions ──────────────────────────────────────────────────────────
  @Get('accounts/:maTK/permissions')
  getPermissions(@Param('maTK') maTK: string) { return this.adminService.getPermissions(maTK) }

  @Put('accounts/:maTK/permissions')
  updatePermissions(@Param('maTK') maTK: string, @Body() dto: UpdatePermissionsDto) {
    return this.adminService.updatePermissions(maTK, dto)
  }

  // ─── Service Catalog ──────────────────────────────────────────────────────
  @Get('services')
  listServices(
    @Query('q') q?: string,
    @Query('nhom') nhom?: string,
    @Query('page') page?: string,
  ) {
    return this.adminService.listServices({ q, nhom, page: page ? Number(page) : 1 })
  }

  @Post('services')
  createService(@Body() dto: CreateServiceDto) { return this.adminService.createService(dto) }

  @Patch('services/:maThuThuat')
  updateService(@Param('maThuThuat') id: string, @Body() dto: UpdateServiceDto) {
    return this.adminService.updateService(id, dto)
  }

  // ─── Audit Logs ───────────────────────────────────────────────────────────
  @Get('logs')
  getLogs(@Query() dto: QueryLogDto) { return this.adminService.getLogs(dto) }
}
