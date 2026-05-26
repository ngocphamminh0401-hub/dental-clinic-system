export declare enum GioiTinh {
    Nam = "Nam",
    Nu = "Nu",
    Khac = "Khac"
}
export declare class CreatePatientDto {
    hoTen: string;
    ngaySinh?: string;
    gioiTinh: GioiTinh;
    diaChi?: string;
    soDienThoai?: string;
    email?: string;
    ngheNghiep?: string;
    nguoiLienHe?: string;
    sdtNguoiLienHe?: string;
    maTK?: string;
}
