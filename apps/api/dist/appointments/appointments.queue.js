"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppointmentQueue = void 0;
const common_1 = require("@nestjs/common");
const bullmq_1 = require("bullmq");
const ioredis_1 = require("ioredis");
let AppointmentQueue = class AppointmentQueue {
    onModuleInit() {
        const connection = createRedisConnection();
        this.queue = new bullmq_1.Queue('appointment-notifications', { connection });
    }
    async onModuleDestroy() {
        await this.queue?.close();
    }
    async addReminderJob(appointment) {
        const remindAt = new Date(appointment.ngayGio).getTime() - 24 * 60 * 60 * 1000;
        const delay = Math.max(0, remindAt - Date.now());
        const payload = {
            maLH: appointment.maLH,
            kenh: 'SMS',
            noiDung: `Nhắc lịch hẹn: ${appointment.maLH} lúc ${appointment.ngayGio.toISOString()}`,
            thoiGianGui: new Date(remindAt).toISOString(),
        };
        await this.queue.add('appointment-reminder', payload, {
            delay,
            removeOnComplete: true,
            removeOnFail: true,
        });
    }
    async addFollowUpJob(appointment) {
        const followUpAt = new Date(appointment.ngayGio).getTime() + 24 * 60 * 60 * 1000;
        const delay = Math.max(0, followUpAt - Date.now());
        const payload = {
            maLH: appointment.maLH,
            kenh: 'EMAIL',
            noiDung: `Nhắc tái khám sau lịch hẹn ${appointment.maLH}`,
            thoiGianGui: new Date(followUpAt).toISOString(),
        };
        await this.queue.add('appointment-followup', payload, {
            delay,
            removeOnComplete: true,
            removeOnFail: true,
        });
    }
};
exports.AppointmentQueue = AppointmentQueue;
exports.AppointmentQueue = AppointmentQueue = __decorate([
    (0, common_1.Injectable)()
], AppointmentQueue);
function createRedisConnection() {
    const url = process.env.REDIS_URL;
    return url
        ? new ioredis_1.default(url, { maxRetriesPerRequest: null })
        : new ioredis_1.default({ host: 'localhost', port: 6379, maxRetriesPerRequest: null });
}
//# sourceMappingURL=appointments.queue.js.map