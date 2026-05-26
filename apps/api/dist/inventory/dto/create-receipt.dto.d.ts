export declare class ChiTietNhapDto {
    maVT: string;
    soLuong: number;
    donGia: number;
    hanSuDung?: string;
}
export declare class CreateReceiptDto {
    maNV: string;
    maNCC?: string;
    ngayNhap?: string;
    soHoaDon?: string;
    ghiChu?: string;
    chiTiet: ChiTietNhapDto[];
}
