declare class PermissionItemDto {
    tenChucNang: string;
    quyenXem: boolean;
    quyenThem: boolean;
    quyenSua: boolean;
    quyenXoa: boolean;
}
export declare class UpdatePermissionsDto {
    permissions: PermissionItemDto[];
}
export {};
