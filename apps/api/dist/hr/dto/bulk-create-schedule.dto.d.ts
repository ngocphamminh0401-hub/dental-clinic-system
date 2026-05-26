import { CaLamViec } from '@prisma/client';
declare class ScheduleItemDto {
    maNV: string;
    ngayLamViec: string;
    caLamViec: CaLamViec;
    ghiChu?: string;
}
export declare class BulkCreateScheduleDto {
    schedules: ScheduleItemDto[];
}
export {};
