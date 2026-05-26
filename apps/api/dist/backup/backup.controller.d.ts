import { BackupService } from './backup.service';
export declare class BackupController {
    private backupService;
    constructor(backupService: BackupService);
    trigger(): Promise<import("./backup.service").BackupRecord>;
    history(): Promise<import("./backup.service").BackupRecord[]>;
    restore(id: string): Promise<{
        ok: boolean;
        message: string;
    }>;
}
