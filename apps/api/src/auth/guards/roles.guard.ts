import { Injectable, CanActivate, ExecutionContext, ForbiddenException } from '@nestjs/common'
import { Reflector } from '@nestjs/core'
import { PrismaService } from '../../prisma/prisma.service'
import { ROLES_KEY } from '../decorators/roles.decorator'

interface AuthUser {
  maTK: string
  vaiTro: string
}

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(
    private reflector: Reflector,
    private prisma: PrismaService,
  ) {}

  async canActivate(ctx: ExecutionContext): Promise<boolean> {
    const requiredRoles = this.reflector.getAllAndOverride<string[]>(ROLES_KEY, [
      ctx.getHandler(),
      ctx.getClass(),
    ])
    if (!requiredRoles?.length) return true

    const req = ctx.switchToHttp().getRequest<{ user?: AuthUser; method: string }>()
    const user = req.user
    if (!user) return false

    if (user.vaiTro === 'admin') return true
    if (requiredRoles.includes(user.vaiTro)) return true

    const chucNang = this.reflector.get<string>('chucNang', ctx.getHandler())
    if (!chucNang) throw new ForbiddenException('Không đủ quyền truy cập')

    const pq = await this.prisma.phanQuyen.findFirst({
      where: { maTK: user.maTK, tenChucNang: chucNang },
    })
    if (!pq) throw new ForbiddenException('Không có quyền truy cập chức năng này')

    const method = req.method
    if (method === 'GET' && !pq.quyenXem) throw new ForbiddenException()
    if (method === 'POST' && !pq.quyenThem) throw new ForbiddenException()
    if (['PUT', 'PATCH'].includes(method) && !pq.quyenSua) throw new ForbiddenException()
    if (method === 'DELETE' && !pq.quyenXoa) throw new ForbiddenException()
    return true
  }
}
