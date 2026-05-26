"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var BackupService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.BackupService = void 0;
const common_1 = require("@nestjs/common");
const schedule_1 = require("@nestjs/schedule");
const child_process_1 = require("child_process");
const util_1 = require("util");
const promises_1 = require("fs/promises");
const path_1 = require("path");
const execFileAsync = (0, util_1.promisify)(child_process_1.execFile);
const BACKUP_DIR = (0, path_1.join)(process.cwd(), 'backups');
const HISTORY_FILE = (0, path_1.join)(BACKUP_DIR, 'history.json');
let BackupService = BackupService_1 = class BackupService {
    constructor() {
        this.logger = new common_1.Logger(BackupService_1.name);
    }
    async scheduledBackup() {
        this.logger.log('Starting scheduled database backup...');
        await this.runBackup('auto');
    }
    triggerManualBackup() {
        return this.runBackup('manual');
    }
    async getHistory(limit = 20) {
        try {
            const raw = await (0, promises_1.readFile)(HISTORY_FILE, 'utf-8');
            return JSON.parse(raw).slice(0, limit);
        }
        catch {
            return [];
        }
    }
    async restoreBackup(id) {
        const history = await this.getHistory(100);
        const record = history.find((r) => r.id === id);
        if (!record)
            return { ok: false, message: 'Không tìm thấy bản sao lưu' };
        if (record.status !== 'success')
            return { ok: false, message: 'Bản sao lưu không hợp lệ' };
        try {
            const dbUrl = process.env.DATABASE_URL ?? '';
            const url = new URL(dbUrl);
            const env = { ...process.env, PGPASSWORD: url.password };
            await execFileAsync('psql', [
                '-h', url.hostname,
                '-p', url.port || '5432',
                '-U', url.username,
                '-d', url.pathname.slice(1),
                '-f', record.filepath,
                '--no-password',
            ], { env });
            this.logger.log(`Restore successful from ${record.filename}`);
            return { ok: true, message: `Đã phục hồi thành công từ ${record.filename}` };
        }
        catch (e) {
            const msg = e.message;
            this.logger.error(`Restore failed: ${msg}`);
            return { ok: false, message: msg };
        }
    }
    async runBackup(type) {
        await (0, promises_1.mkdir)(BACKUP_DIR, { recursive: true });
        const now = new Date();
        const ts = now.toISOString().replace(/[:.T]/g, '-').slice(0, 19);
        const filename = `backup_${ts}.sql`;
        const filepath = (0, path_1.join)(BACKUP_DIR, filename);
        const id = `BK_${ts}`;
        const record = {
            id, filename, filepath, size: 0,
            timestamp: now.toISOString(), type, status: 'failed',
        };
        try {
            const dbUrl = process.env.DATABASE_URL ?? '';
            const url = new URL(dbUrl);
            const env = { ...process.env, PGPASSWORD: url.password };
            await execFileAsync('pg_dump', [
                '-h', url.hostname,
                '-p', url.port || '5432',
                '-U', url.username,
                '-d', url.pathname.slice(1),
                '-f', filepath,
                '--no-password',
            ], { env });
            const stats = await (0, promises_1.stat)(filepath);
            record.size = stats.size;
            record.status = 'success';
            this.logger.log(`Backup successful: ${filename} (${stats.size} bytes)`);
        }
        catch (e) {
            record.error = e.message;
            this.logger.error(`Backup failed: ${record.error}`);
        }
        await this.appendHistory(record);
        return record;
    }
    async appendHistory(record) {
        const existing = await this.getHistory(100);
        const updated = [record, ...existing].slice(0, 100);
        await (0, promises_1.writeFile)(HISTORY_FILE, JSON.stringify(updated, null, 2), 'utf-8');
    }
};
exports.BackupService = BackupService;
__decorate([
    (0, schedule_1.Cron)('0 2 * * *'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], BackupService.prototype, "scheduledBackup", null);
exports.BackupService = BackupService = BackupService_1 = __decorate([
    (0, common_1.Injectable)()
], BackupService);
//# sourceMappingURL=backup.service.js.map