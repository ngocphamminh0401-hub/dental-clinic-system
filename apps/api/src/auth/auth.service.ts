import { Injectable, UnauthorizedException } from '@nestjs/common'
import { JwtService } from '@nestjs/jwt'
import * as bcrypt from 'bcryptjs'
import { PrismaService } from '../prisma/prisma.service'
import { LoginDto } from './dto/login.dto'

@Injectable()
export class AuthService {
  constructor(
    private prisma: PrismaService,
    private jwt: JwtService,
  ) {}

  async login(dto: LoginDto) {
    const tk = await this.prisma.taiKhoan.findUnique({
      where: { tenDangNhap: dto.tenDangNhap },
      include: { nhanVien: true },
    })
    if (!tk || !tk.trangThai) throw new UnauthorizedException('Tài khoản không hợp lệ hoặc đã bị vô hiệu hóa')

    const valid = await bcrypt.compare(dto.matKhau, tk.matKhau)
    if (!valid) throw new UnauthorizedException('Sai mật khẩu')

    const accessToken = this.jwt.sign({
      sub: tk.maTK,
      tenDangNhap: tk.tenDangNhap,
      vaiTro: tk.vaiTro,
    })

    return {
      accessToken,
      user: {
        maTK: tk.maTK,
        tenDangNhap: tk.tenDangNhap,
        vaiTro: tk.vaiTro,
        hoTen: tk.nhanVien?.hoTen ?? tk.tenDangNhap,
        maNV: tk.nhanVien?.maNV ?? null,
      },
    }
  }

  hashPassword(plain: string): Promise<string> {
    return bcrypt.hash(plain, 12)
  }
}
