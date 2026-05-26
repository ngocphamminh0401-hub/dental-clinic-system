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
exports.QuerySupplyDto = void 0;
const class_validator_1 = require("class-validator");
class QuerySupplyDto {
}
exports.QuerySupplyDto = QuerySupplyDto;
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], QuerySupplyDto.prototype, "q", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], QuerySupplyDto.prototype, "maNhom", void 0);
__decorate([
    (0, class_validator_1.IsIn)(['true', 'false']),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], QuerySupplyDto.prototype, "lowStock", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], QuerySupplyDto.prototype, "page", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], QuerySupplyDto.prototype, "limit", void 0);
__decorate([
    (0, class_validator_1.IsIn)(['tenVT', 'tonKho', 'giaNhap', 'hanSuDung']),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], QuerySupplyDto.prototype, "sortBy", void 0);
__decorate([
    (0, class_validator_1.IsIn)(['asc', 'desc']),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], QuerySupplyDto.prototype, "sortDir", void 0);
//# sourceMappingURL=query-supply.dto.js.map