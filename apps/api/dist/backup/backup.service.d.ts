export interface BackupRecord {
    id: string;
    filename: string;
    filepath: string;
    size: number;
    timestamp: string;
    type: 'auto' | 'manual';
    status: 'success' | 'failed';
    error?: string;
}
export declare class BackupService {
    private readonly logger;
    scheduledBackup(): Promise<void>;
    triggerManualBackup(): Promise<BackupRecord>;
    getHistory(limit?: number): Promise<BackupRecord[]>;
    restoreBackup(id: string): Promise<{
        ok: boolean;
        message: string;
    }>;
    private runBackup;
    private appendHistory;
}
