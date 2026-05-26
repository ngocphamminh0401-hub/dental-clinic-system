import { OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import type { LichHen, KenhThongBao } from '@prisma/client';
export type AppointmentJobType = 'appointment-reminder' | 'appointment-followup';
export interface AppointmentJobData {
    maLH: string;
    kenh: KenhThongBao;
    noiDung: string;
    thoiGianGui: string;
}
export declare class AppointmentQueue implements OnModuleInit, OnModuleDestroy {
    private queue;
    onModuleInit(): void;
    onModuleDestroy(): Promise<void>;
    addReminderJob(appointment: LichHen): Promise<void>;
    addFollowUpJob(appointment: LichHen): Promise<void>;
}
