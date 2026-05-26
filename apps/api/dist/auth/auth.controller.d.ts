import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';
export declare class AuthController {
    private authService;
    constructor(authService: AuthService);
    login(dto: LoginDto): Promise<{
        accessToken: string;
        user: {
            maTK: string;
            tenDangNhap: string;
            vaiTro: import("@prisma/client").$Enums.VaiTro;
            hoTen: string;
        };
    }>;
}
