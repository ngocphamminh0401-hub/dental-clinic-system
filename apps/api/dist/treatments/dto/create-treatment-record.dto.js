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
exports.CreateTreatmentRecordDto = exports.DonThuocDto = exports.ChiTietDonThuocDto = exports.HoSoRangUpdateDto = exports.ChiTietDieuTriDto = exports.PhieuKhamDto = void 0;
const class_validator_1 = require("class-validator");
const class_transformer_1 = require("class-transformer");
const client_1 = require("@prisma/client");
class PhieuKhamDto {
}
exports.PhieuKhamDto = PhieuKhamDto;
__decorate([
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], PhieuKhamDto.prototype, "maBN", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], PhieuKhamDto.prototype, "maNV", void 0);
__decorate([
    (0, class_validator_1.IsDateString)(),
    __metadata("design:type", String)
], PhieuKhamDto.prototype, "ngayKham", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], PhieuKhamDto.prototype, "trieuChung", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], PhieuKhamDto.prototype, "chuanDoan", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], PhieuKhamDto.prototype, "keHoachDieuTri", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], PhieuKhamDto.prototype, "luuY", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsDateString)(),
    __metadata("design:type", String)
], PhieuKhamDto.prototype, "ngayTaiKham", void 0);
class ChiTietDieuTriDto {
}
exports.ChiTietDieuTriDto = ChiTietDieuTriDto;
__decorate([
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], ChiTietDieuTriDto.prototype, "maThuThuat", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], ChiTietDieuTriDto.prototype, "viTriRang", void 0);
__decorate([
    (0, class_validator_1.IsInt)(),
    (0, class_validator_1.Min)(1),
    __metadata("design:type", Number)
], ChiTietDieuTriDto.prototype, "soLuong", void 0);
__decorate([
    (0, class_validator_1.IsInt)(),
    (0, class_validator_1.Min)(0),
    __metadata("design:type", Number)
], ChiTietDieuTriDto.prototype, "donGia", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsInt)(),
    (0, class_validator_1.Min)(0),
    __metadata("design:type", Number)
], ChiTietDieuTriDto.prototype, "thanhTien", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsEnum)(client_1.TrangThaiChiTietDieuTri),
    __metadata("design:type", String)
], ChiTietDieuTriDto.prototype, "trangThai", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], ChiTietDieuTriDto.prototype, "ghiChu", void 0);
class HoSoRangUpdateDto {
}
exports.HoSoRangUpdateDto = HoSoRangUpdateDto;
__decorate([
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], HoSoRangUpdateDto.prototype, "viTriRang", void 0);
__decorate([
    (0, class_validator_1.IsEnum)(client_1.TinhTrangRang),
    __metadata("design:type", String)
], HoSoRangUpdateDto.prototype, "tinhTrang", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], HoSoRangUpdateDto.prototype, "moTaChiTiet", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], HoSoRangUpdateDto.prototype, "ghiChu", void 0);
class ChiTietDonThuocDto {
}
exports.ChiTietDonThuocDto = ChiTietDonThuocDto;
__decorate([
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], ChiTietDonThuocDto.prototype, "maThuoc", void 0);
__decorate([
    (0, class_validator_1.IsInt)(),
    (0, class_validator_1.Min)(1),
    __metadata("design:type", Number)
], ChiTietDonThuocDto.prototype, "soLuong", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], ChiTietDonThuocDto.prototype, "donViTinh", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], ChiTietDonThuocDto.prototype, "cachDung", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsInt)(),
    (0, class_validator_1.Min)(1),
    __metadata("design:type", Number)
], ChiTietDonThuocDto.prototype, "soNgayDung", void 0);
__decorate([
    (0, class_validator_1.IsInt)(),
    (0, class_validator_1.Min)(0),
    __metadata("design:type", Number)
], ChiTietDonThuocDto.prototype, "donGia", void 0);
class DonThuocDto {
}
exports.DonThuocDto = DonThuocDto;
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], DonThuocDto.prototype, "loiDan", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsDateString)(),
    __metadata("design:type", String)
], DonThuocDto.prototype, "ngayHetHan", void 0);
__decorate([
    (0, class_validator_1.IsArray)(),
    (0, class_validator_1.ValidateNested)({ each: true }),
    (0, class_transformer_1.Type)(() => ChiTietDonThuocDto),
    __metadata("design:type", Array)
], DonThuocDto.prototype, "chiTiet", void 0);
class CreateTreatmentRecordDto {
}
exports.CreateTreatmentRecordDto = CreateTreatmentRecordDto;
__decorate([
    (0, class_validator_1.ValidateNested)(),
    (0, class_transformer_1.Type)(() => PhieuKhamDto),
    __metadata("design:type", PhieuKhamDto)
], CreateTreatmentRecordDto.prototype, "phieuKham", void 0);
__decorate([
    (0, class_validator_1.IsArray)(),
    (0, class_validator_1.ValidateNested)({ each: true }),
    (0, class_transformer_1.Type)(() => ChiTietDieuTriDto),
    __metadata("design:type", Array)
], CreateTreatmentRecordDto.prototype, "chiTietDieuTri", void 0);
__decorate([
    (0, class_validator_1.IsArray)(),
    (0, class_validator_1.ValidateNested)({ each: true }),
    (0, class_transformer_1.Type)(() => HoSoRangUpdateDto),
    __metadata("design:type", Array)
], CreateTreatmentRecordDto.prototype, "hoSoRangUpdates", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.ValidateNested)(),
    (0, class_transformer_1.Type)(() => DonThuocDto),
    __metadata("design:type", DonThuocDto)
], CreateTreatmentRecordDto.prototype, "donThuoc", void 0);
//# sourceMappingURL=create-treatment-record.dto.js.map