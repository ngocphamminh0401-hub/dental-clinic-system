import { Injectable, NestInterceptor, ExecutionContext, CallHandler } from '@nestjs/common'
import { Observable, tap } from 'rxjs'
import { Request } from 'express'
import { PrismaService } from '../../prisma/prisma.service'

interface AuthUser {
  maTK?: string
}

@Injectable()
export class LoggingInterceptor implements NestInterceptor {
  constructor(private prisma: PrismaService) {}

  intercept(ctx: ExecutionContext, next: CallHandler): Observable<unknown> {
    const req = ctx.switchToHttp().getRequest<Request & { user?: AuthUser }>()
    const { method, url } = req

    if (!['POST', 'PUT', 'PATCH', 'DELETE'].includes(method)) return next.handle()

    const user = req.user
    const forwarded = req.headers['x-forwarded-for']
    const ipAddress = (Array.isArray(forwarded) ? forwarded[0] : forwarded) ??
      req.socket.remoteAddress ?? 'unknown'

    const entity = url.replace(/^\/api\//, '').split('/')[0] ?? 'unknown'

    const actionMap: Record<string, string> = {
      POST: 'CREATE',
      PUT: 'UPDATE',
      PATCH: 'UPDATE',
      DELETE: 'DELETE',
    }
    const action = actionMap[method]

    // Redact sensitive fields before logging
    const sanitizedBody = { ...(req.body as Record<string, unknown>) }
    if ('matKhau' in sanitizedBody) sanitizedBody['matKhau'] = '[REDACTED]'

    return next.handle().pipe(
      tap({
        next: (response) => {
          const responseId =
            typeof response === 'object' && response !== null
              ? ((response as Record<string, unknown>).maTK ??
                  (response as Record<string, unknown>).id)
              : undefined

          this.prisma.systemLog
            .create({
              data: {
                maTK: user?.maTK,
                action,
                entity,
                details: { method, url, body: sanitizedBody as Record<string, string>, responseId } as object,
                ipAddress: String(ipAddress).substring(0, 50),
              },
            })
            .catch(() => {/* audit log failure is non-fatal */})
        },
      }),
    )
  }
}
