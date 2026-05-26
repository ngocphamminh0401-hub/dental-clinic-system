import { Injectable, Logger } from '@nestjs/common'
import { Cron } from '@nestjs/schedule'
import { execFile } from 'child_process'
import { promisify } from 'util'
import { mkdir, readFile, writeFile, stat } from 'fs/promises'
import { join } from 'path'

const execFileAsync = promisify(execFile)
const BACKUP_DIR = join(process.cwd(), 'backups')
const HISTORY_FILE = join(BACKUP_DIR, 'history.json')

export interface BackupRecord {
  id: string
  filename: string
  filepath: string
  size: number
  timestamp: string
  type: 'auto' | 'manual'
  status: 'success' | 'failed'
  error?: string
}

@Injectable()
export class BackupService {
  private readonly logger = new Logger(BackupService.name)

  @Cron('0 2 * * *')
  async scheduledBackup() {
    this.logger.log('Starting scheduled database backup...')
    await this.runBackup('auto')
  }

  triggerManualBackup(): Promise<BackupRecord> {
    return this.runBackup('manual')
  }

  async getHistory(limit = 20): Promise<BackupRecord[]> {
    try {
      const raw = await readFile(HISTORY_FILE, 'utf-8')
      return (JSON.parse(raw) as BackupRecord[]).slice(0, limit)
    } catch {
      return []
    }
  }

  async restoreBackup(id: string): Promise<{ ok: boolean; message: string }> {
    const history = await this.getHistory(100)
    const record = history.find((r) => r.id === id)
    if (!record) return { ok: false, message: 'Không tìm thấy bản sao lưu' }
    if (record.status !== 'success') return { ok: false, message: 'Bản sao lưu không hợp lệ' }

    try {
      const dbUrl = process.env.DATABASE_URL ?? ''
      const url = new URL(dbUrl)
      const env = { ...process.env, PGPASSWORD: url.password }

      await execFileAsync(
        'psql',
        [
          '-h', url.hostname,
          '-p', url.port || '5432',
          '-U', url.username,
          '-d', url.pathname.slice(1),
          '-f', record.filepath,
          '--no-password',
        ],
        { env },
      )
      this.logger.log(`Restore successful from ${record.filename}`)
      return { ok: true, message: `Đã phục hồi thành công từ ${record.filename}` }
    } catch (e) {
      const msg = (e as Error).message
      this.logger.error(`Restore failed: ${msg}`)
      return { ok: false, message: msg }
    }
  }

  private async runBackup(type: 'auto' | 'manual'): Promise<BackupRecord> {
    await mkdir(BACKUP_DIR, { recursive: true })

    const now = new Date()
    const ts = now.toISOString().replace(/[:.T]/g, '-').slice(0, 19)
    const filename = `backup_${ts}.sql`
    const filepath = join(BACKUP_DIR, filename)
    const id = `BK_${ts}`

    const record: BackupRecord = {
      id, filename, filepath, size: 0,
      timestamp: now.toISOString(), type, status: 'failed',
    }

    try {
      const dbUrl = process.env.DATABASE_URL ?? ''
      const url = new URL(dbUrl)
      const env = { ...process.env, PGPASSWORD: url.password }

      await execFileAsync(
        'pg_dump',
        [
          '-h', url.hostname,
          '-p', url.port || '5432',
          '-U', url.username,
          '-d', url.pathname.slice(1),
          '-f', filepath,
          '--no-password',
        ],
        { env },
      )

      const stats = await stat(filepath)
      record.size = stats.size
      record.status = 'success'
      this.logger.log(`Backup successful: ${filename} (${stats.size} bytes)`)
    } catch (e) {
      record.error = (e as Error).message
      this.logger.error(`Backup failed: ${record.error}`)
    }

    await this.appendHistory(record)
    return record
  }

  private async appendHistory(record: BackupRecord) {
    const existing = await this.getHistory(100)
    const updated = [record, ...existing].slice(0, 100)
    await writeFile(HISTORY_FILE, JSON.stringify(updated, null, 2), 'utf-8')
  }
}
