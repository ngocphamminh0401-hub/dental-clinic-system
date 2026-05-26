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
exports.HrController = void 0;
const common_1 = require("@nestjs/common");
const hr_service_1 = require("./hr.service");
const update_employee_dto_1 = require("./dto/update-employee.dto");
const bulk_create_schedule_dto_1 = require("./dto/bulk-create-schedule.dto");
const query_schedule_dto_1 = require("./dto/query-schedule.dto");
const create_leave_dto_1 = require("./dto/create-leave.dto");
const approve_leave_dto_1 = require("./dto/approve-leave.dto");
const create_attendance_dto_1 = require("./dto/create-attendance.dto");
let HrController = class HrController {
    constructor(hrService) {
        this.hrService = hrService;
    }
    listEmployees(q, page, limit) {
        return this.hrService.listEmployees({ q, page: page ? Number(page) : 1, limit: limit ? Number(limit) : 20 });
    }
    getEmployee(maNV) { return this.hrService.getEmployee(maNV); }
    updateEmployee(maNV, dto) {
        return this.hrService.updateEmployee(maNV, dto);
    }
    getPerformance(maNV, thang, nam) {
        const now = new Date();
        return this.hrService.getPerformance(maNV, thang ? Number(thang) : now.getMonth() + 1, nam ? Number(nam) : now.getFullYear());
    }
    getPayrollPreview(thang, nam) {
        const now = new Date();
        return this.hrService.getPayrollPreview(thang ? Number(thang) : now.getMonth() + 1, nam ? Number(nam) : now.getFullYear());
    }
    getSchedules(dto) { return this.hrService.getSchedules(dto); }
    bulkCreateSchedules(dto) { return this.hrService.bulkCreateSchedules(dto); }
    deleteSchedule(maLich) { return this.hrService.deleteSchedule(maLich); }
    listAttendance(maNV, thang, nam, page) {
        return this.hrService.listAttendance({
            maNV,
            thang: thang ? Number(thang) : undefined,
            nam: nam ? Number(nam) : undefined,
            page: page ? Number(page) : 1,
        });
    }
    createAttendance(dto) { return this.hrService.createAttendance(dto); }
    listLeaves(maNV, trangThaiDuyet, page) {
        return this.hrService.listLeaves({
            maNV,
            trangThaiDuyet: trangThaiDuyet,
            page: page ? Number(page) : 1,
        });
    }
    createLeave(dto) { return this.hrService.createLeave(dto); }
    approveLeave(maNP, dto) {
        return this.hrService.approveLeave(maNP, dto);
    }
};
exports.HrController = HrController;
__decorate([
    (0, common_1.Get)('employees'),
    __param(0, (0, common_1.Query)('q')),
    __param(1, (0, common_1.Query)('page')),
    __param(2, (0, common_1.Query)('limit')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, String]),
    __metadata("design:returntype", void 0)
], HrController.prototype, "listEmployees", null);
__decorate([
    (0, common_1.Get)('employees/:maNV'),
    __param(0, (0, common_1.Param)('maNV')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], HrController.prototype, "getEmployee", null);
__decorate([
    (0, common_1.Patch)('employees/:maNV'),
    __param(0, (0, common_1.Param)('maNV')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, update_employee_dto_1.UpdateEmployeeDto]),
    __metadata("design:returntype", void 0)
], HrController.prototype, "updateEmployee", null);
__decorate([
    (0, common_1.Get)('performance/:maNV'),
    __param(0, (0, common_1.Param)('maNV')),
    __param(1, (0, common_1.Query)('thang')),
    __param(2, (0, common_1.Query)('nam')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, String]),
    __metadata("design:returntype", void 0)
], HrController.prototype, "getPerformance", null);
__decorate([
    (0, common_1.Get)('payroll'),
    __param(0, (0, common_1.Query)('thang')),
    __param(1, (0, common_1.Query)('nam')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", void 0)
], HrController.prototype, "getPayrollPreview", null);
__decorate([
    (0, common_1.Get)('schedules'),
    __param(0, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [query_schedule_dto_1.QueryScheduleDto]),
    __metadata("design:returntype", void 0)
], HrController.prototype, "getSchedules", null);
__decorate([
    (0, common_1.Post)('schedules/bulk-create'),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [bulk_create_schedule_dto_1.BulkCreateScheduleDto]),
    __metadata("design:returntype", void 0)
], HrController.prototype, "bulkCreateSchedules", null);
__decorate([
    (0, common_1.Delete)('schedules/:maLich'),
    __param(0, (0, common_1.Param)('maLich')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], HrController.prototype, "deleteSchedule", null);
__decorate([
    (0, common_1.Get)('attendance'),
    __param(0, (0, common_1.Query)('maNV')),
    __param(1, (0, common_1.Query)('thang')),
    __param(2, (0, common_1.Query)('nam')),
    __param(3, (0, common_1.Query)('page')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, String, String]),
    __metadata("design:returntype", void 0)
], HrController.prototype, "listAttendance", null);
__decorate([
    (0, common_1.Post)('attendance'),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [create_attendance_dto_1.CreateAttendanceDto]),
    __metadata("design:returntype", void 0)
], HrController.prototype, "createAttendance", null);
__decorate([
    (0, common_1.Get)('leaves'),
    __param(0, (0, common_1.Query)('maNV')),
    __param(1, (0, common_1.Query)('trangThaiDuyet')),
    __param(2, (0, common_1.Query)('page')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, String]),
    __metadata("design:returntype", void 0)
], HrController.prototype, "listLeaves", null);
__decorate([
    (0, common_1.Post)('leaves'),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [create_leave_dto_1.CreateLeaveDto]),
    __metadata("design:returntype", void 0)
], HrController.prototype, "createLeave", null);
__decorate([
    (0, common_1.Patch)('leaves/:maNP/approve'),
    __param(0, (0, common_1.Param)('maNP')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, approve_leave_dto_1.ApproveLeaveDto]),
    __metadata("design:returntype", void 0)
], HrController.prototype, "approveLeave", null);
exports.HrController = HrController = __decorate([
    (0, common_1.Controller)('hr'),
    __metadata("design:paramtypes", [hr_service_1.HrService])
], HrController);
//# sourceMappingURL=hr.controller.js.map