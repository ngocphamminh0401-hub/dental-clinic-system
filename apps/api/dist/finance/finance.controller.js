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
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.FinanceController = void 0;
const common_1 = require("@nestjs/common");
const client_1 = require("@prisma/client");
const collect_debt_dto_1 = require("./dto/collect-debt.dto");
const process_payment_dto_1 = require("./dto/process-payment.dto");
const query_revenue_dto_1 = require("./dto/query-revenue.dto");
const finance_service_1 = require("./finance.service");
let FinanceController = class FinanceController {
    constructor(svc) {
        this.svc = svc;
    }
    generateDraft(maPK) {
        return this.svc.generateDraftInvoice(maPK);
    }
    listInvoices(page, limit, trangThai, tuNgay, denNgay) {
        return this.svc.listInvoices({
            page: page ? +page : 1,
            limit: limit ? +limit : 20,
            trangThai,
            tuNgay,
            denNgay,
        });
    }
    getInvoice(maTT) {
        return this.svc.getInvoice(maTT);
    }
    createInvoice(dto) {
        return this.svc.createInvoice(dto);
    }
    collectPayment(maTT, dto) {
        return this.svc.collectPayment(maTT, dto);
    }
    listDebts(trangThai, page, limit) {
        return this.svc.listDebts({
            trangThai,
            page: page ? +page : 1,
            limit: limit ? +limit : 20,
        });
    }
    getRevenueReport(query) {
        return this.svc.getRevenueReport(query);
    }
};
exports.FinanceController = FinanceController;
__decorate([
    (0, common_1.Get)('invoices/generate/:maPK'),
    __param(0, (0, common_1.Param)('maPK')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], FinanceController.prototype, "generateDraft", null);
__decorate([
    (0, common_1.Get)('invoices'),
    __param(0, (0, common_1.Query)('page')),
    __param(1, (0, common_1.Query)('limit')),
    __param(2, (0, common_1.Query)('trangThai')),
    __param(3, (0, common_1.Query)('tuNgay')),
    __param(4, (0, common_1.Query)('denNgay')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, String, String, String]),
    __metadata("design:returntype", void 0)
], FinanceController.prototype, "listInvoices", null);
__decorate([
    (0, common_1.Get)('invoices/:maTT'),
    __param(0, (0, common_1.Param)('maTT')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], FinanceController.prototype, "getInvoice", null);
__decorate([
    (0, common_1.Post)('payments'),
    (0, common_1.HttpCode)(common_1.HttpStatus.CREATED),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [process_payment_dto_1.ProcessPaymentDto]),
    __metadata("design:returntype", void 0)
], FinanceController.prototype, "createInvoice", null);
__decorate([
    (0, common_1.Post)('payments/:maTT/collect'),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    __param(0, (0, common_1.Param)('maTT')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, collect_debt_dto_1.CollectDebtDto]),
    __metadata("design:returntype", void 0)
], FinanceController.prototype, "collectPayment", null);
__decorate([
    (0, common_1.Get)('debts'),
    __param(0, (0, common_1.Query)('trangThai')),
    __param(1, (0, common_1.Query)('page')),
    __param(2, (0, common_1.Query)('limit')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, String]),
    __metadata("design:returntype", void 0)
], FinanceController.prototype, "listDebts", null);
__decorate([
    (0, common_1.Get)('reports/revenue'),
    __param(0, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [query_revenue_dto_1.QueryRevenueDto]),
    __metadata("design:returntype", void 0)
], FinanceController.prototype, "getRevenueReport", null);
exports.FinanceController = FinanceController = __decorate([
    (0, common_1.Controller)(),
    __metadata("design:paramtypes", [finance_service_1.FinanceService])
], FinanceController);
//# sourceMappingURL=finance.controller.js.map