import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../prisma/prisma.service';
import { LoginDto } from './dto/login.dto';
export declare class AuthService {
    private prisma;
    private jwt;
    constructor(prisma: PrismaService, jwt: JwtService);
    login(dto: LoginDto): Promise<{
        accessToken: string;
        user: {
            maTK: string;
            tenDangNhap: string;
            vaiTro: import("@prisma/client").$Enums.VaiTro;
            hoTen: string;
        };
    }>;
    hashPassword(plain: string): Promise<string>;
}
