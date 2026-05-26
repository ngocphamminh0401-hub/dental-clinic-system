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
Object.defineProperty(exports, "__esModule", { value: true });
exports.ReportsService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
const exceljs_1 = require("exceljs");
const pdfkit_1 = require("pdfkit");
let ReportsService = class ReportsService {
    constructor(prisma) {
        this.prisma = prisma;
    }
    async getRevenue(startDate, endDate) {
        const [payments, expenses] = await Promise.all([
            this.prisma.thanhToan.groupBy({
                by: ['ngayThanhToan'],
                where: {
                    ngayThanhToan: { gte: startDate, lte: endDate },
                    trangThai: 'DaThanhToan',
                },
                _sum: { daThanhToan: true },
                orderBy: { ngayThanhToan: 'asc' },
            }),
            this.prisma.khoanChi.groupBy({
                by: ['ngay'],
                where: { ngay: { gte: startDate, lte: endDate } },
                _sum: { soTien: true },
                orderBy: { ngay: 'asc' },
            }),
        ]);
        const revenueMap = new Map();
        const expenseMap = new Map();
        for (const p of payments) {
            const key = p.ngayThanhToan.toISOString().slice(0, 10);
            revenueMap.set(key, Number(p._sum.daThanhToan ?? 0));
        }
        for (const e of expenses) {
            const key = e.ngay.toISOString().slice(0, 10);
            expenseMap.set(key, Number(e._sum.soTien ?? 0));
        }
        const allDates = [
            ...new Set([...revenueMap.keys(), ...expenseMap.keys()]),
        ].sort();
        const daily = allDates.map((date) => ({
            date,
            revenue: revenueMap.get(date) ?? 0,
            expense: expenseMap.get(date) ?? 0,
            profit: (revenueMap.get(date) ?? 0) - (expenseMap.get(date) ?? 0),
        }));
        const totalRevenue = daily.reduce((s, d) => s + d.revenue, 0);
        const totalExpense = daily.reduce((s, d) => s + d.expense, 0);
        return {
            daily,
            totals: {
                revenue: totalRevenue,
                expense: totalExpense,
                profit: totalRevenue - totalExpense,
            },
        };
    }
    async getPatients(startDate, endDate) {
        const [newPatients, totalVisits, byPaymentMethod, byDoctorRaw] = await Promise.all([
            this.prisma.benhNhan.count({
                where: { ngayTao: { gte: startDate, lte: endDate } },
            }),
            this.prisma.phieuKham.count({
                where: { ngayKham: { gte: startDate, lte: endDate } },
            }),
            this.prisma.thanhToan.groupBy({
                by: ['phuongThuc'],
                where: { ngayThanhToan: { gte: startDate, lte: endDate } },
                _count: { maTT: true },
                _sum: { daThanhToan: true },
            }),
            this.prisma.phieuKham.groupBy({
                by: ['maNV'],
                where: { ngayKham: { gte: startDate, lte: endDate } },
                _count: { maPK: true },
                orderBy: { _count: { maPK: 'desc' } },
                take: 10,
            }),
        ]);
        const maNVList = byDoctorRaw.map((d) => d.maNV);
        const nhanViens = await this.prisma.nhanVien.findMany({
            where: { maNV: { in: maNVList } },
            select: { maNV: true, hoTen: true },
        });
        const nvMap = new Map(nhanViens.map((nv) => [nv.maNV, nv.hoTen]));
        return {
            newPatients,
            totalVisits,
            byPaymentMethod: byPaymentMethod.map((p) => ({
                method: p.phuongThuc,
                count: p._count.maTT,
                amount: Number(p._sum.daThanhToan ?? 0),
            })),
            byDoctor: byDoctorRaw.map((d) => ({
                maNV: d.maNV,
                hoTen: nvMap.get(d.maNV) ?? d.maNV,
                count: d._count.maPK,
            })),
        };
    }
    async getMaterials(startDate, endDate) {
        const grouped = await this.prisma.chiTietXuatKho.groupBy({
            by: ['maVT'],
            where: {
                phieuXuatKho: { ngayXuat: { gte: startDate, lte: endDate } },
            },
            _sum: { soLuong: true, donGia: true },
            orderBy: { _sum: { soLuong: 'desc' } },
            take: 10,
        });
        const maVTList = grouped.map((g) => g.maVT);
        const vatTieus = await this.prisma.vatTieu.findMany({
            where: { maVT: { in: maVTList } },
            select: { maVT: true, tenVT: true, donViTinh: true },
        });
        const vtMap = new Map(vatTieus.map((v) => [v.maVT, v]));
        return grouped.map((g, i) => ({
            rank: i + 1,
            maVT: g.maVT,
            tenVT: vtMap.get(g.maVT)?.tenVT ?? g.maVT,
            donViTinh: vtMap.get(g.maVT)?.donViTinh ?? '',
            soLuong: g._sum.soLuong ?? 0,
            tongChiPhi: Number(g._sum.donGia ?? 0),
        }));
    }
    async exportExcel(startDate, endDate, res) {
        const [revenue, patients, materials] = await Promise.all([
            this.getRevenue(startDate, endDate),
            this.getPatients(startDate, endDate),
            this.getMaterials(startDate, endDate),
        ]);
        const wb = new exceljs_1.default.Workbook();
        wb.creator = 'Phong Kham Nha Khoa Thien Nhan';
        wb.created = new Date();
        const ws1 = wb.addWorksheet('Doanh thu');
        ws1.columns = [
            { header: 'Ngay', key: 'date', width: 14 },
            { header: 'Doanh thu (VND)', key: 'revenue', width: 22 },
            { header: 'Chi phi (VND)', key: 'expense', width: 20 },
            { header: 'Loi nhuan (VND)', key: 'profit', width: 20 },
        ];
        this.styleHeaderRow(ws1);
        revenue.daily.forEach((r) => {
            const row = ws1.addRow(r);
            row.getCell('revenue').numFmt = '#,##0';
            row.getCell('expense').numFmt = '#,##0';
            row.getCell('profit').numFmt = '#,##0';
            row.getCell('profit').font = {
                color: { argb: r.profit >= 0 ? 'FF16A34A' : 'FFDC2626' },
            };
        });
        const totalRow = ws1.addRow({
            date: 'TONG CONG',
            revenue: revenue.totals.revenue,
            expense: revenue.totals.expense,
            profit: revenue.totals.profit,
        });
        totalRow.font = { bold: true };
        totalRow.eachCell((c) => { c.numFmt = '#,##0'; });
        const ws2 = wb.addWorksheet('Benh nhan');
        ws2.columns = [{ header: 'Chi so / Ten', key: 'label', width: 32 }, { header: 'Gia tri', key: 'value', width: 20 }];
        this.styleHeaderRow(ws2);
        ws2.addRow({ label: 'Benh nhan moi', value: patients.newPatients });
        ws2.addRow({ label: 'Tong luot kham', value: patients.totalVisits });
        ws2.addRow({});
        ws2.addRow({ label: '-- Luot kham theo bac si --' }).font = { bold: true };
        patients.byDoctor.forEach((d) => ws2.addRow({ label: d.hoTen, value: d.count }));
        ws2.addRow({});
        ws2.addRow({ label: '-- Phuong thuc thanh toan --' }).font = { bold: true };
        patients.byPaymentMethod.forEach((p) => ws2.addRow({ label: p.method, value: p.count }));
        const ws3 = wb.addWorksheet('Vat tu tieu hao');
        ws3.columns = [
            { header: 'Hang', key: 'rank', width: 8 },
            { header: 'Ma vat tu', key: 'maVT', width: 14 },
            { header: 'Ten vat tu', key: 'tenVT', width: 36 },
            { header: 'Don vi', key: 'donViTinh', width: 12 },
            { header: 'So luong xuat', key: 'soLuong', width: 16 },
            { header: 'Tong chi phi (VND)', key: 'tongChiPhi', width: 22 },
        ];
        this.styleHeaderRow(ws3);
        materials.forEach((m) => {
            const row = ws3.addRow(m);
            row.getCell('tongChiPhi').numFmt = '#,##0';
        });
        const stamp = new Date().toISOString().slice(0, 10).replace(/-/g, '');
        res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
        res.setHeader('Content-Disposition', `attachment; filename="BaoCao_ThienNhan_${stamp}.xlsx"`);
        await wb.xlsx.write(res);
        res.end();
    }
    styleHeaderRow(ws) {
        const row = ws.getRow(1);
        row.font = { bold: true, color: { argb: 'FFFFFFFF' }, size: 11 };
        row.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF2563EB' } };
        row.alignment = { vertical: 'middle', horizontal: 'center' };
        row.height = 26;
        row.eachCell((cell) => {
            cell.border = {
                top: { style: 'thin' },
                left: { style: 'thin' },
                bottom: { style: 'thin' },
                right: { style: 'thin' },
            };
        });
    }
    async exportPdf(startDate, endDate, res) {
        const [revenue, patients, materials] = await Promise.all([
            this.getRevenue(startDate, endDate),
            this.getPatients(startDate, endDate),
            this.getMaterials(startDate, endDate),
        ]);
        const stamp = new Date().toISOString().slice(0, 10).replace(/-/g, '');
        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', `attachment; filename="BaoCao_ThienNhan_${stamp}.pdf"`);
        const doc = new pdfkit_1.default({ margin: 50, size: 'A4' });
        doc.pipe(res);
        const fmt = (n) => n.toLocaleString('en-US').replace(/,/g, '.');
        doc
            .fontSize(20)
            .font('Helvetica-Bold')
            .text('PHONG KHAM NHA KHOA THIEN NHAN', { align: 'center' });
        doc
            .fontSize(13)
            .font('Helvetica')
            .text('BAO CAO TONG HOP KINH DOANH', { align: 'center' });
        doc
            .fontSize(10)
            .text(`Ky bao cao: ${startDate.toISOString().slice(0, 10)} -> ${endDate.toISOString().slice(0, 10)}`, { align: 'center' });
        doc.moveDown(0.5);
        doc.moveTo(50, doc.y).lineTo(545, doc.y).stroke('#2563EB');
        doc.moveDown(1);
        doc.fontSize(13).font('Helvetica-Bold').text('1. TONG QUAN');
        doc.moveDown(0.4);
        doc.fontSize(10).font('Helvetica');
        const kpis = [
            ['Tong doanh thu', `${fmt(revenue.totals.revenue)} VND`],
            ['Tong chi phi', `${fmt(revenue.totals.expense)} VND`],
            ['Loi nhuan', `${fmt(revenue.totals.profit)} VND`],
            ['Benh nhan moi', String(patients.newPatients)],
            ['Tong luot kham', String(patients.totalVisits)],
        ];
        kpis.forEach(([label, val]) => {
            doc.text(`${label}:`, { continued: true, width: 200 });
            doc.text(`  ${val}`, { align: 'left' });
        });
        doc.moveDown(1);
        doc.fontSize(13).font('Helvetica-Bold').text('2. DOANH THU THEO NGAY');
        doc.moveDown(0.4);
        this.drawPdfTable(doc, ['Ngay', 'Doanh thu (VND)', 'Chi phi (VND)', 'Loi nhuan (VND)'], revenue.daily.slice(0, 25).map((r) => [
            r.date,
            fmt(r.revenue),
            fmt(r.expense),
            fmt(r.profit),
        ]));
        doc.moveDown(1);
        if (doc.y > 650)
            doc.addPage();
        doc.fontSize(13).font('Helvetica-Bold').text('3. LUOT KHAM THEO BAC SI');
        doc.moveDown(0.4);
        this.drawPdfTable(doc, ['Bac si', 'Luot kham'], patients.byDoctor.map((d) => [d.hoTen, String(d.count)]));
        doc.moveDown(1);
        if (doc.y > 620)
            doc.addPage();
        doc.fontSize(13).font('Helvetica-Bold').text('4. TOP 10 VAT TU TIEU HAO');
        doc.moveDown(0.4);
        this.drawPdfTable(doc, ['#', 'Ten vat tu', 'Don vi', 'So luong'], materials.map((m) => [
            String(m.rank),
            m.tenVT.slice(0, 28),
            m.donViTinh,
            String(m.soLuong),
        ]));
        doc.moveDown(2);
        doc
            .fontSize(8)
            .font('Helvetica')
            .fillColor('#64748b')
            .text(`Bao cao duoc tao tu dong boi He thong Quan ly Phong kham Nha khoa Thien Nhan — ${new Date().toISOString().slice(0, 19).replace('T', ' ')}`, { align: 'center' });
        doc.end();
    }
    drawPdfTable(doc, headers, rows) {
        const marginLeft = 50;
        const tableWidth = 495;
        const colW = tableWidth / headers.length;
        const rowH = 18;
        let y = doc.y;
        doc.fontSize(9);
        doc.font('Helvetica-Bold');
        headers.forEach((h, i) => {
            doc
                .rect(marginLeft + i * colW, y, colW, rowH)
                .fillAndStroke('#2563EB', '#1d4ed8');
            doc
                .fillColor('white')
                .text(h, marginLeft + i * colW + 4, y + 4, { width: colW - 8, lineBreak: false });
        });
        y += rowH;
        doc.font('Helvetica');
        rows.forEach((row, ri) => {
            if (y > 740) {
                doc.addPage();
                y = 50;
            }
            const bg = ri % 2 === 0 ? '#f8fafc' : '#ffffff';
            row.forEach((cell, ci) => {
                doc
                    .rect(marginLeft + ci * colW, y, colW, rowH)
                    .fillAndStroke(bg, '#e2e8f0');
                doc
                    .fillColor('#0f172a')
                    .text(cell, marginLeft + ci * colW + 4, y + 4, { width: colW - 8, lineBreak: false });
            });
            y += rowH;
        });
        doc.y = y + 2;
        doc.fillColor('black');
    }
};
exports.ReportsService = ReportsService;
exports.ReportsService = ReportsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], ReportsService);
//# sourceMappingURL=reports.service.js.map