import { Module } from '@nestjs/common'
import { PrismaModule } from './prisma/prisma.module'
import { PatientsModule } from './patients/patients.module'
import { AppointmentsModule } from './appointments/appointments.module'
import { TreatmentsModule } from './treatments/treatments.module'
import { FinanceModule } from './finance/finance.module'
import { InventoryModule } from './inventory/inventory.module'
import { AuthModule } from './auth/auth.module'
import { AdminModule } from './admin/admin.module'
import { BackupModule } from './backup/backup.module'
import { HrModule } from './hr/hr.module'
import { ReportsModule } from './reports/reports.module'
import { LabOrdersModule } from './lab-orders/lab-orders.module'

@Module({
  imports: [
    PrismaModule,
    PatientsModule,
    AppointmentsModule,
    TreatmentsModule,
    FinanceModule,
    InventoryModule,
    AuthModule,
    AdminModule,
    BackupModule,
    HrModule,
    ReportsModule,
    LabOrdersModule,
  ],
})
export class AppModule {}
