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
exports.InventoryController = void 0;
const common_1 = require("@nestjs/common");
const create_issue_dto_1 = require("./dto/create-issue.dto");
const create_receipt_dto_1 = require("./dto/create-receipt.dto");
const query_supply_dto_1 = require("./dto/query-supply.dto");
const inventory_service_1 = require("./inventory.service");
let InventoryController = class InventoryController {
    constructor(svc) {
        this.svc = svc;
    }
    getStats() {
        return this.svc.getStats();
    }
    getLowStock() {
        return this.svc.getLowStockAlerts();
    }
    getExpiring(days) {
        return this.svc.getExpiringAlerts(days ? +days : 30);
    }
    listSupplies(query) {
        return this.svc.listSupplies(query);
    }
    listSuppliers() {
        return this.svc.listSuppliers();
    }
    listReceipts(page, limit) {
        return this.svc.listReceipts({ page: page ? +page : 1, limit: limit ? +limit : 20 });
    }
    getReceipt(maNK) {
        return this.svc.getReceipt(maNK);
    }
    createReceipt(dto) {
        return this.svc.createReceipt(dto);
    }
    listIssues(page, limit) {
        return this.svc.listIssues({ page: page ? +page : 1, limit: limit ? +limit : 20 });
    }
    getIssue(maXK) {
        return this.svc.getIssue(maXK);
    }
    createIssue(dto) {
        return this.svc.createIssue(dto);
    }
};
exports.InventoryController = InventoryController;
__decorate([
    (0, common_1.Get)('stats'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], InventoryController.prototype, "getStats", null);
__decorate([
    (0, common_1.Get)('alerts/low-stock'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], InventoryController.prototype, "getLowStock", null);
__decorate([
    (0, common_1.Get)('alerts/expiring'),
    __param(0, (0, common_1.Query)('days')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], InventoryController.prototype, "getExpiring", null);
__decorate([
    (0, common_1.Get)('supplies'),
    __param(0, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [query_supply_dto_1.QuerySupplyDto]),
    __metadata("design:returntype", void 0)
], InventoryController.prototype, "listSupplies", null);
__decorate([
    (0, common_1.Get)('suppliers'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], InventoryController.prototype, "listSuppliers", null);
__decorate([
    (0, common_1.Get)('receipts'),
    __param(0, (0, common_1.Query)('page')),
    __param(1, (0, common_1.Query)('limit')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", void 0)
], InventoryController.prototype, "listReceipts", null);
__decorate([
    (0, common_1.Get)('receipts/:maNK'),
    __param(0, (0, common_1.Param)('maNK')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], InventoryController.prototype, "getReceipt", null);
__decorate([
    (0, common_1.Post)('receipts'),
    (0, common_1.HttpCode)(common_1.HttpStatus.CREATED),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [create_receipt_dto_1.CreateReceiptDto]),
    __metadata("design:returntype", void 0)
], InventoryController.prototype, "createReceipt", null);
__decorate([
    (0, common_1.Get)('issues'),
    __param(0, (0, common_1.Query)('page')),
    __param(1, (0, common_1.Query)('limit')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", void 0)
], InventoryController.prototype, "listIssues", null);
__decorate([
    (0, common_1.Get)('issues/:maXK'),
    __param(0, (0, common_1.Param)('maXK')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], InventoryController.prototype, "getIssue", null);
__decorate([
    (0, common_1.Post)('issues'),
    (0, common_1.HttpCode)(common_1.HttpStatus.CREATED),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [create_issue_dto_1.CreateIssueDto]),
    __metadata("design:returntype", void 0)
], InventoryController.prototype, "createIssue", null);
exports.InventoryController = InventoryController = __decorate([
    (0, common_1.Controller)('inventory'),
    __metadata("design:paramtypes", [inventory_service_1.InventoryService])
], InventoryController);
//# sourceMappingURL=inventory.controller.js.map