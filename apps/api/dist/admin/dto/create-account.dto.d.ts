import { VaiTro } from '@prisma/client';
export declare class CreateAccountDto {
    tenDangNhap: string;
    matKhau: string;
    vaiTro: VaiTro;
    hoTen: string;
    chucVu: string;
    soDienThoai?: string;
    email?: string;
}
