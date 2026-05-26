import { Injectable, OnModuleDestroy, OnModuleInit } from '@nestjs/common'
import { Queue } from 'bullmq'
import IORedis from 'ioredis'
import type { LichHen, KenhThongBao } from '@prisma/client'

export type AppointmentJobType = 'appointment-reminder' | 'appointment-followup'

export interface AppointmentJobData {
  maLH: string
  kenh: KenhThongBao
  noiDung: string
  thoiGianGui: string
}

@Injectable()
export class AppointmentQueue implements OnModuleInit, OnModuleDestroy {
  private queue!: Queue<AppointmentJobData>

  onModuleInit() {
    const connection = createRedisConnection()
    this.queue = new Queue<AppointmentJobData>('appointment-notifications', { connection })
  }

  async onModuleDestroy() {
    await this.queue?.close()
  }

  async addReminderJob(appointment: LichHen) {
    const remindAt = new Date(appointment.ngayGio).getTime() - 24 * 60 * 60 * 1000
    const delay = Math.max(0, remindAt - Date.now())
    const payload: AppointmentJobData = {
      maLH: appointment.maLH,
      kenh: 'SMS',
      noiDung: `Nhắc lịch hẹn: ${appointment.maLH} lúc ${appointment.ngayGio.toISOString()}`,
      thoiGianGui: new Date(remindAt).toISOString(),
    }

    await this.queue.add('appointment-reminder', payload, {
      delay,
      removeOnComplete: true,
      removeOnFail: true,
    })
  }

  async addFollowUpJob(appointment: LichHen) {
    const followUpAt = new Date(appointment.ngayGio).getTime() + 24 * 60 * 60 * 1000
    const delay = Math.max(0, followUpAt - Date.now())
    const payload: AppointmentJobData = {
      maLH: appointment.maLH,
      kenh: 'EMAIL',
      noiDung: `Nhắc tái khám sau lịch hẹn ${appointment.maLH}`,
      thoiGianGui: new Date(followUpAt).toISOString(),
    }

    await this.queue.add('appointment-followup', payload, {
      delay,
      removeOnComplete: true,
      removeOnFail: true,
    })
  }
}

function createRedisConnection() {
  const url = process.env.REDIS_URL
  return url
    ? new IORedis(url, { maxRetriesPerRequest: null })
    : new IORedis({ host: 'localhost', port: 6379, maxRetriesPerRequest: null })
}
