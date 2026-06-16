import 'dotenv/config'
import { NestFactory } from '@nestjs/core'
import { ValidationPipe } from '@nestjs/common'
import { NestExpressApplication } from '@nestjs/platform-express'
import { join } from 'path'
import { AppModule } from './app.module'
import { LoggingInterceptor } from './common/interceptors/logging.interceptor'
import { PrismaService } from './prisma/prisma.service'

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule)

  app.useStaticAssets(join(process.cwd(), 'uploads'), { prefix: '/uploads' })

  app.enableCors({
    origin: (origin, callback) => {
      // Allow requests with no origin (curl, mobile apps) and any localhost/LAN origin in dev
      if (!origin || /^http:\/\/(localhost|127\.0\.0\.1|172\.\d+\.\d+\.\d+)(:\d+)?$/.test(origin)) {
        callback(null, true)
      } else {
        callback(null, process.env.FRONTEND_URL ?? 'http://localhost:3000')
      }
    },
    credentials: true,
  })
  app.useGlobalPipes(
    new ValidationPipe({ whitelist: true, transform: true, forbidNonWhitelisted: true }),
  )
  app.setGlobalPrefix('api')

  // Global audit log interceptor — captures all mutating requests
  const prisma = app.get(PrismaService)
  app.useGlobalInterceptors(new LoggingInterceptor(prisma))

  const port = process.env.PORT ?? 3001
  await app.listen(port)
  console.log(`API running on http://localhost:${port}/api`)
}

bootstrap()
