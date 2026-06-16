import { Module } from '@nestjs/common'
import { PrismaModule } from '../prisma/prisma.module'
import { LabOrdersController } from './lab-orders.controller'
import { LabOrdersService } from './lab-orders.service'

@Module({
  imports: [PrismaModule],
  controllers: [LabOrdersController],
  providers: [LabOrdersService],
})
export class LabOrdersModule {}
