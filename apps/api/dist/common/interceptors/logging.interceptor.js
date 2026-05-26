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
exports.LoggingInterceptor = void 0;
const common_1 = require("@nestjs/common");
const rxjs_1 = require("rxjs");
const prisma_service_1 = require("../../prisma/prisma.service");
let LoggingInterceptor = class LoggingInterceptor {
    constructor(prisma) {
        this.prisma = prisma;
    }
    intercept(ctx, next) {
        const req = ctx.switchToHttp().getRequest();
        const { method, url } = req;
        if (!['POST', 'PUT', 'PATCH', 'DELETE'].includes(method))
            return next.handle();
        const user = req.user;
        const forwarded = req.headers['x-forwarded-for'];
        const ipAddress = (Array.isArray(forwarded) ? forwarded[0] : forwarded) ??
            req.socket.remoteAddress ?? 'unknown';
        const entity = url.replace(/^\/api\//, '').split('/')[0] ?? 'unknown';
        const actionMap = {
            POST: 'CREATE',
            PUT: 'UPDATE',
            PATCH: 'UPDATE',
            DELETE: 'DELETE',
        };
        const action = actionMap[method];
        const sanitizedBody = { ...req.body };
        if ('matKhau' in sanitizedBody)
            sanitizedBody['matKhau'] = '[REDACTED]';
        return next.handle().pipe((0, rxjs_1.tap)({
            next: (response) => {
                const responseId = typeof response === 'object' && response !== null
                    ? (response.maTK ??
                        response.id)
                    : undefined;
                this.prisma.systemLog
                    .create({
                    data: {
                        maTK: user?.maTK,
                        action,
                        entity,
                        details: { method, url, body: sanitizedBody, responseId },
                        ipAddress: String(ipAddress).substring(0, 50),
                    },
                })
                    .catch(() => { });
            },
        }));
    }
};
exports.LoggingInterceptor = LoggingInterceptor;
exports.LoggingInterceptor = LoggingInterceptor = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], LoggingInterceptor);
//# sourceMappingURL=logging.interceptor.js.map