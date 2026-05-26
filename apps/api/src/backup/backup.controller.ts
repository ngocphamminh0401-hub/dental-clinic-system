import { Controller, Post, Get, Param, UseGuards } from '@nestjs/common'
import { BackupService } from './backup.service'
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard'
import { RolesGuard } from '../auth/guards/roles.guard'
import { Roles } from '../auth/decorators/roles.decorator'

@Controller('admin/backup')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('admin')
export class BackupController {
  constructor(private backupService: BackupService) {}

  @Post()
  trigger() { return this.backupService.triggerManualBackup() }

  @Get('history')
  history() { return this.backupService.getHistory() }

  @Post('restore/:id')
  restore(@Param('id') id: string) { return this.backupService.restoreBackup(id) }
}
