import { TinhTrangRang, TrangThaiChiTietDieuTri } from '@prisma/client';
export declare class PhieuKhamDto {
    maBN: string;
    maNV: string;
    ngayKham: string;
    trieuChung?: string;
    chuanDoan?: string;
    keHoachDieuTri?: string;
    luuY?: string;
    ngayTaiKham?: string;
}
export declare class ChiTietDieuTriDto {
    maThuThuat: string;
    viTriRang?: string;
    soLuong: number;
    donGia: number;
    thanhTien?: number;
    trangThai?: TrangThaiChiTietDieuTri;
    ghiChu?: string;
}
export declare class HoSoRangUpdateDto {
    viTriRang: string;
    tinhTrang: TinhTrangRang;
    moTaChiTiet?: string;
    ghiChu?: string;
}
export declare class ChiTietDonThuocDto {
    maThuoc: string;
    soLuong: number;
    donViTinh: string;
    cachDung?: string;
    soNgayDung?: number;
    donGia: number;
}
export declare class DonThuocDto {
    loiDan?: string;
    ngayHetHan?: string;
    chiTiet: ChiTietDonThuocDto[];
}
export declare class CreateTreatmentRecordDto {
    phieuKham: PhieuKhamDto;
    chiTietDieuTri: ChiTietDieuTriDto[];
    hoSoRangUpdates: HoSoRangUpdateDto[];
    donThuoc?: DonThuocDto;
}
