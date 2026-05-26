import { PrismaService } from '../prisma/prisma.service';
import { Response } from 'express';
export declare class ReportsService {
    private prisma;
    constructor(prisma: PrismaService);
    getRevenue(startDate: Date, endDate: Date): Promise<{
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
    getPatients(startDate: Date, endDate: Date): Promise<{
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
    getMaterials(startDate: Date, endDate: Date): Promise<{
        rank: number;
        maVT: string;
        tenVT: string;
        donViTinh: string;
        soLuong: number;
        tongChiPhi: number;
    }[]>;
    exportExcel(startDate: Date, endDate: Date, res: Response): Promise<void>;
    private styleHeaderRow;
    exportPdf(startDate: Date, endDate: Date, res: Response): Promise<void>;
    private drawPdfTable;
}
