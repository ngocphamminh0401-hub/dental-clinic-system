import { Response } from 'express';
import { ReportsService } from './reports.service';
export declare class ReportsController {
    private svc;
    constructor(svc: ReportsService);
    getRevenue(startDate?: string, endDate?: string): Promise<{
        daily: {
            date: string;
            revenue: number;
            expense: number;
            profit: number;
        }[];
        totals: {
            revenue: number;
            expense: number;
            profit: number;
        };
    }>;
    getPatients(startDate?: string, endDate?: string): Promise<{
        newPatients: number;
        totalVisits: number;
        byPaymentMethod: {
            method: string;
            count: number;
            amount: number;
        }[];
        byDoctor: {
            maNV: string;
            hoTen: string;
            count: number;
        }[];
    }>;
    getMaterials(startDate?: string, endDate?: string): Promise<{
        rank: number;
        maVT: string;
        tenVT: string;
        donViTinh: string;
        soLuong: number;
        tongChiPhi: number;
    }[]>;
    exportExcel(startDate: string | undefined, endDate: string | undefined, res: Response): Promise<void>;
    exportPdf(startDate: string | undefined, endDate: string | undefined, res: Response): Promise<void>;
}
