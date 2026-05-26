"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.NotificationProcessor = void 0;
const common_1 = require("@nestjs/common");
const bullmq_1 = require("bullmq");
const ioredis_1 = require("ioredis");
const prisma_service_1 = require("../prisma/prisma.service");
let NotificationProcessor = class NotificationProcessor {
    constructor(prisma) {
        this.prisma = prisma;
    }
    onModuleInit() {
        const connection = createRedisConnection();
        this.worker = new bullmq_1.Worker('appointment-notifications', async (job) => {
            const { maLH, kenh, noiDung, thoiGianGui } = job.data;
            let daGui = true;
            let lyDoLoi = null;
            try {
                await simulateExternalSend(kenh);
            }
            catch (error) {
                daGui = false;
                lyDoLoi = error instanceof Error ? error.message : 'Gui that bai';
            }
            await this.prisma.thongBaoLichHen.create({
                data: {
                    maLH,
                    kenh,
                    noiDung,
                    thoiGianGui: new Date(thoiGianGui),
                    daGui,
                    lyDoLoi,
                },
            });
        }, { connection, concurrency: 3 });
    }
    async onModuleDestroy() {
        await this.worker?.close();
    }
};
exports.NotificationProcessor = NotificationProcessor;
exports.NotificationProcessor = NotificationProcessor = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], NotificationProcessor);
function createRedisConnection() {
    const url = process.env.REDIS_URL;
    return url
        ? new ioredis_1.default(url, { maxRetriesPerRequest: null })
        : new ioredis_1.default({ host: 'localhost', port: 6379, maxRetriesPerRequest: null });
}
async function simulateExternalSend(_kenh) {
    await new Promise((resolve) => setTimeout(resolve, 200));
    if (Math.random() < 0.15)
        throw new Error('Khong the ket noi dich vu gui thong bao');
}
//# sourceMappingURL=appointments.processor.js.map