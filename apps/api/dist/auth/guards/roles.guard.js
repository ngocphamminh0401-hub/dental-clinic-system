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
exports.RolesGuard = void 0;
const common_1 = require("@nestjs/common");
const core_1 = require("@nestjs/core");
const prisma_service_1 = require("../../prisma/prisma.service");
const roles_decorator_1 = require("../decorators/roles.decorator");
let RolesGuard = class RolesGuard {
    constructor(reflector, prisma) {
        this.reflector = reflector;
        this.prisma = prisma;
    }
    async canActivate(ctx) {
        const requiredRoles = this.reflector.getAllAndOverride(roles_decorator_1.ROLES_KEY, [
            ctx.getHandler(),
            ctx.getClass(),
        ]);
        if (!requiredRoles?.length)
            return true;
        const req = ctx.switchToHttp().getRequest();
        const user = req.user;
        if (!user)
            return false;
        if (user.vaiTro === 'admin')
            return true;
        if (requiredRoles.includes(user.vaiTro))
            return true;
        const chucNang = this.reflector.get('chucNang', ctx.getHandler());
        if (!chucNang)
            throw new common_1.ForbiddenException('Không đủ quyền truy cập');
        const pq = await this.prisma.phanQuyen.findFirst({
            where: { maTK: user.maTK, tenChucNang: chucNang },
        });
        if (!pq)
            throw new common_1.ForbiddenException('Không có quyền truy cập chức năng này');
        const method = req.method;
        if (method === 'GET' && !pq.quyenXem)
            throw new common_1.ForbiddenException();
        if (method === 'POST' && !pq.quyenThem)
            throw new common_1.ForbiddenException();
        if (['PUT', 'PATCH'].includes(method) && !pq.quyenSua)
            throw new common_1.ForbiddenException();
        if (method === 'DELETE' && !pq.quyenXoa)
            throw new common_1.ForbiddenException();
        return true;
    }
};
exports.RolesGuard = RolesGuard;
exports.RolesGuard = RolesGuard = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [core_1.Reflector,
        prisma_service_1.PrismaService])
], RolesGuard);
//# sourceMappingURL=roles.guard.js.map