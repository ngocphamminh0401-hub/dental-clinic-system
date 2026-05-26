import { NestInterceptor, ExecutionContext, CallHandler } from '@nestjs/common';
import { Observable } from 'rxjs';
import { PrismaService } from '../../prisma/prisma.service';
export declare class LoggingInterceptor implements NestInterceptor {
    private prisma;
    constructor(prisma: PrismaService);
    intercept(ctx: ExecutionContext, next: CallHandler): Observable<unknown>;
}
