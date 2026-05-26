import { Module } from '@nestjs/common'
import { ScheduleModule } from '@nestjs/schedule'
import { AuthModule } from '../auth/auth.module'
import { PrismaModule } from '../prisma/prisma.module'
import { BackupService } from './backup.service'
import { BackupController } from './backup.controller'

@Module({
  imports: [ScheduleModule.forRoot(), AuthModule, PrismaModule],
  providers: [BackupService],
  controllers: [BackupController],
})
export class BackupModule {}
