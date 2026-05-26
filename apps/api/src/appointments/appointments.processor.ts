import { Injectable, OnModuleDestroy, OnModuleInit } from '@nestjs/common'
import { Worker } from 'bullmq'
import IORedis from 'ioredis'
import type { AppointmentJobData, AppointmentJobType } from './appointments.queue'
import { PrismaService } from '../prisma/prisma.service'

@Injectable()
export class NotificationProcessor implements OnModuleInit, OnModuleDestroy {
  private worker!: Worker<AppointmentJobData, void, AppointmentJobType>

  constructor(private readonly prisma: PrismaService) {}

  onModuleInit() {
    const connection = createRedisConnection()
    this.worker = new Worker<AppointmentJobData, void, AppointmentJobType>(
      'appointment-notifications',
      async (job) => {
        const { maLH, kenh, noiDung, thoiGianGui } = job.data
        let daGui = true
        let lyDoLoi: string | null = null

        try {
          await simulateExternalSend(kenh)
        } catch (error) {
          daGui = false
          lyDoLoi = error instanceof Error ? error.message : 'Gui that bai'
        }

        await this.prisma.thongBaoLichHen.create({
          data: {
            maLH,
            kenh,
            noiDung,
            thoiGianGui: new Date(thoiGianGui),
            daGui,
            lyDoLoi,
          },
        })
      },
      { connection, concurrency: 3 },
    )
  }

  async onModuleDestroy() {
    await this.worker?.close()
  }
}

function createRedisConnection() {
  const url = process.env.REDIS_URL
  return url
    ? new IORedis(url, { maxRetriesPerRequest: null })
    : new IORedis({ host: 'localhost', port: 6379, maxRetriesPerRequest: null })
}

async function simulateExternalSend(_kenh: string) {
  await new Promise((resolve) => setTimeout(resolve, 200))
  if (Math.random() < 0.15) throw new Error('Khong the ket noi dich vu gui thong bao')
}
