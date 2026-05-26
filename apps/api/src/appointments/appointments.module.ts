import { Module } from '@nestjs/common'
import { AppointmentsController } from './appointments.controller'
import { AppointmentsService } from './appointments.service'
import { AppointmentQueue } from './appointments.queue'
import { NotificationProcessor } from './appointments.processor'

@Module({
  controllers: [AppointmentsController],
  providers: [AppointmentsService, AppointmentQueue, NotificationProcessor],
})
export class AppointmentsModule {}
