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
exports.AuthService = void 0;
const common_1 = require("@nestjs/common");
const jwt_1 = require("@nestjs/jwt");
const bcrypt = require("bcryptjs");
const prisma_service_1 = require("../prisma/prisma.service");
let AuthService = class AuthService {
    constructor(prisma, jwt) {
        this.prisma = prisma;
        this.jwt = jwt;
    }
    async login(dto) {
        const tk = await this.prisma.taiKhoan.findUnique({
            where: { tenDangNhap: dto.tenDangNhap },
            include: { nhanVien: true },
        });
        if (!tk || !tk.trangThai)
            throw new common_1.UnauthorizedException('Tài khoản không hợp lệ hoặc đã bị vô hiệu hóa');
        const valid = await bcrypt.compare(dto.matKhau, tk.matKhau);
        if (!valid)
            throw new common_1.UnauthorizedException('Sai mật khẩu');
        const accessToken = this.jwt.sign({
            sub: tk.maTK,
            tenDangNhap: tk.tenDangNhap,
            vaiTro: tk.vaiTro,
        });
        return {
            accessToken,
            user: {
                maTK: tk.maTK,
                tenDangNhap: tk.tenDangNhap,
                vaiTro: tk.vaiTro,
                hoTen: tk.nhanVien?.hoTen ?? tk.tenDangNhap,
            },
        };
    }
    hashPassword(plain) {
        return bcrypt.hash(plain, 12);
    }
};
exports.AuthService = AuthService;
exports.AuthService = AuthService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        jwt_1.JwtService])
], AuthService);
//# sourceMappingURL=auth.service.js.map