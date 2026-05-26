-- CreateEnum
CREATE TYPE "VaiTro" AS ENUM ('admin', 'bacsi', 'letan', 'ketoan', 'kithuat');

-- CreateEnum
CREATE TYPE "GioiTinh" AS ENUM ('Nam', 'Nu', 'Khac');

-- CreateEnum
CREATE TYPE "TrangThaiLichHen" AS ENUM ('CHO_KHAM', 'DANG_KHAM', 'HOAN_TAT', 'VANG_MAT');

-- CreateEnum
CREATE TYPE "NguonDatLich" AS ENUM ('TrucTiep', 'DienThoai', 'Online');

-- CreateEnum
CREATE TYPE "KenhThongBao" AS ENUM ('SMS', 'EMAIL', 'ZALO');

-- CreateEnum
CREATE TYPE "TrangThaiChiTietDieuTri" AS ENUM ('DaThucHien', 'ChuaThucHien', 'HuyBo');

-- CreateEnum
CREATE TYPE "LoaiNhaCungCap" AS ENUM ('Labo', 'VatTu', 'CaHai');

-- CreateEnum
CREATE TYPE "TrangThaiPhieuLabo" AS ENUM ('ChoGui', 'DangLam', 'NhanKetQua', 'HoanThanh');

-- CreateEnum
CREATE TYPE "TrangThaiCongNo" AS ENUM ('ChuaThu', 'DaThu', 'QuaHan');

-- CreateEnum
CREATE TYPE "PhuongThucThanhToan" AS ENUM ('TienMat', 'ChuyenKhoan', 'The', 'Khac');

-- CreateEnum
CREATE TYPE "TrangThaiThanhToan" AS ENUM ('ChuaThanhToan', 'DaThanhToan', 'No');

-- CreateEnum
CREATE TYPE "LyDoXuatKho" AS ENUM ('DieuTri', 'HuHong', 'ThanhLy', 'Khac');

-- CreateEnum
CREATE TYPE "LoaiAnhXQuang" AS ENUM ('XQuang', 'LamSang');

-- CreateTable
CREATE TABLE "TaiKhoan" (
    "maTK" VARCHAR(20) NOT NULL,
    "tenDangNhap" VARCHAR(50) NOT NULL,
    "matKhau" VARCHAR(255) NOT NULL,
    "vaiTro" "VaiTro" NOT NULL,
    "trangThai" SMALLINT NOT NULL DEFAULT 1,
    "ngayTao" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "ngayCapNhat" TIMESTAMP(3),

    CONSTRAINT "TaiKhoan_pkey" PRIMARY KEY ("maTK")
);

-- CreateTable
CREATE TABLE "NhanVien" (
    "maNV" VARCHAR(20) NOT NULL,
    "maTK" VARCHAR(20) NOT NULL,
    "hoTen" VARCHAR(100) NOT NULL,
    "chucVu" VARCHAR(50) NOT NULL,
    "soDienThoai" VARCHAR(15),
    "email" VARCHAR(100),
    "diaChi" VARCHAR(255),
    "ngayVaoLam" DATE,
    "ngayCapNhat" TIMESTAMP(3),

    CONSTRAINT "NhanVien_pkey" PRIMARY KEY ("maNV")
);

-- CreateTable
CREATE TABLE "PhanQuyen" (
    "maPQ" SERIAL NOT NULL,
    "maTK" VARCHAR(20) NOT NULL,
    "tenChucNang" VARCHAR(100) NOT NULL,
    "quyenXem" SMALLINT NOT NULL DEFAULT 0,
    "quyenThem" SMALLINT NOT NULL DEFAULT 0,
    "quyenSua" SMALLINT NOT NULL DEFAULT 0,
    "quyenXoa" SMALLINT NOT NULL DEFAULT 0,

    CONSTRAINT "PhanQuyen_pkey" PRIMARY KEY ("maPQ")
);

-- CreateTable
CREATE TABLE "CauHinhHeThong" (
    "maCH" SERIAL NOT NULL,
    "tenCauHinh" VARCHAR(100) NOT NULL,
    "giaTri" TEXT,
    "moTa" VARCHAR(255),

    CONSTRAINT "CauHinhHeThong_pkey" PRIMARY KEY ("maCH")
);

-- CreateTable
CREATE TABLE "BenhNhan" (
    "maBN" VARCHAR(20) NOT NULL,
    "maTK" VARCHAR(20),
    "hoTen" VARCHAR(100) NOT NULL,
    "ngaySinh" DATE,
    "gioiTinh" "GioiTinh" NOT NULL,
    "diaChi" VARCHAR(255),
    "soDienThoai" VARCHAR(15),
    "email" VARCHAR(100),
    "ngheNghiep" VARCHAR(100),
    "nguoiLienHe" VARCHAR(100),
    "sdtNguoiLienHe" VARCHAR(15),
    "ngayTao" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "ngayCapNhat" TIMESTAMP(3),

    CONSTRAINT "BenhNhan_pkey" PRIMARY KEY ("maBN")
);

-- CreateTable
CREATE TABLE "TienSuBenh" (
    "maTS" VARCHAR(20) NOT NULL,
    "maBN" VARCHAR(20) NOT NULL,
    "loaiBenh" VARCHAR(100),
    "moTa" TEXT,
    "diUng" TEXT,
    "dangDieuTri" VARCHAR(255),
    "thuocDangDung" TEXT,
    "ngayGhi" DATE NOT NULL,
    "nguoiGhi" VARCHAR(20),

    CONSTRAINT "TienSuBenh_pkey" PRIMARY KEY ("maTS")
);

-- CreateTable
CREATE TABLE "HoSoRang" (
    "maHSR" VARCHAR(20) NOT NULL,
    "maBN" VARCHAR(20) NOT NULL,
    "viTriRang" VARCHAR(10) NOT NULL,
    "tinhTrang" VARCHAR(100),
    "moTaChiTiet" TEXT,
    "ghiChu" TEXT,
    "ngayCapNhat" DATE NOT NULL,
    "maNV" VARCHAR(20),

    CONSTRAINT "HoSoRang_pkey" PRIMARY KEY ("maHSR")
);

-- CreateTable
CREATE TABLE "LichHen" (
    "maLH" VARCHAR(20) NOT NULL,
    "maBN" VARCHAR(20) NOT NULL,
    "maNV" VARCHAR(20) NOT NULL,
    "ngayGio" TIMESTAMP(3) NOT NULL,
    "loaiDichVu" VARCHAR(100),
    "trieuChung" TEXT,
    "trangThai" "TrangThaiLichHen" NOT NULL DEFAULT 'CHO_KHAM',
    "thoiGianDuKien" INTEGER NOT NULL DEFAULT 30,
    "lyDoHuy" TEXT,
    "nguonDatLich" "NguonDatLich",
    "ghiChu" TEXT,
    "ngayTao" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "LichHen_pkey" PRIMARY KEY ("maLH")
);

-- CreateTable
CREATE TABLE "ThongBaoLichHen" (
    "maTB" SERIAL NOT NULL,
    "maLH" VARCHAR(20) NOT NULL,
    "kenh" "KenhThongBao" NOT NULL,
    "noiDung" TEXT NOT NULL,
    "thoiGianGui" TIMESTAMP(3) NOT NULL,
    "daGui" BOOLEAN NOT NULL DEFAULT false,
    "lyDoLoi" VARCHAR(255),

    CONSTRAINT "ThongBaoLichHen_pkey" PRIMARY KEY ("maTB")
);

-- CreateTable
CREATE TABLE "DanhMucThuThuat" (
    "maThuThuat" VARCHAR(20) NOT NULL,
    "tenThuThuat" VARCHAR(150) NOT NULL,
    "nhom" VARCHAR(100),
    "giaDichVu" DECIMAL(15,2) NOT NULL,
    "thoiGianThucHien" INTEGER,
    "moTa" TEXT,
    "trangThai" SMALLINT NOT NULL DEFAULT 1,

    CONSTRAINT "DanhMucThuThuat_pkey" PRIMARY KEY ("maThuThuat")
);

-- CreateTable
CREATE TABLE "DanhMucThuoc" (
    "maThuoc" VARCHAR(20) NOT NULL,
    "tenThuoc" VARCHAR(150) NOT NULL,
    "hoatChat" VARCHAR(150),
    "hamLuong" VARCHAR(50),
    "donViTinh" VARCHAR(20) NOT NULL,
    "giaBan" DECIMAL(15,2) NOT NULL,
    "giaNhap" DECIMAL(15,2),
    "tonKho" INTEGER NOT NULL DEFAULT 0,
    "tonToiThieu" INTEGER,
    "nhaSanXuat" VARCHAR(150),
    "nuocSanXuat" VARCHAR(50),
    "trangThai" SMALLINT NOT NULL DEFAULT 1,

    CONSTRAINT "DanhMucThuoc_pkey" PRIMARY KEY ("maThuoc")
);

-- CreateTable
CREATE TABLE "MauDonThuoc" (
    "maMDT" VARCHAR(20) NOT NULL,
    "maNV" VARCHAR(20) NOT NULL,
    "tenMau" VARCHAR(100) NOT NULL,
    "chiTiet" JSONB,
    "moTa" TEXT,
    "ngayTao" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "MauDonThuoc_pkey" PRIMARY KEY ("maMDT")
);

-- CreateTable
CREATE TABLE "DanhMucVatTieu" (
    "maNhom" VARCHAR(20) NOT NULL,
    "tenNhom" VARCHAR(100) NOT NULL,
    "moTa" VARCHAR(255),

    CONSTRAINT "DanhMucVatTieu_pkey" PRIMARY KEY ("maNhom")
);

-- CreateTable
CREATE TABLE "DanhMucKhoanThu" (
    "maKhoanThu" VARCHAR(20) NOT NULL,
    "tenKhoanThu" VARCHAR(150) NOT NULL,
    "moTa" VARCHAR(255),
    "trangThai" SMALLINT NOT NULL DEFAULT 1,

    CONSTRAINT "DanhMucKhoanThu_pkey" PRIMARY KEY ("maKhoanThu")
);

-- CreateTable
CREATE TABLE "DanhMucKhoanChi" (
    "maKhoanChi" VARCHAR(20) NOT NULL,
    "tenKhoanChi" VARCHAR(150) NOT NULL,
    "moTa" VARCHAR(255),
    "trangThai" SMALLINT NOT NULL DEFAULT 1,

    CONSTRAINT "DanhMucKhoanChi_pkey" PRIMARY KEY ("maKhoanChi")
);

-- CreateTable
CREATE TABLE "PhieuKham" (
    "maPK" VARCHAR(20) NOT NULL,
    "maBN" VARCHAR(20) NOT NULL,
    "maNV" VARCHAR(20) NOT NULL,
    "maLH" VARCHAR(20),
    "ngayKham" TIMESTAMP(3) NOT NULL,
    "trieuChung" TEXT,
    "chuanDoan" TEXT,
    "viTriRangDieuTri" VARCHAR(100),
    "keHoachDieuTri" TEXT,
    "luuY" TEXT,
    "ngayTaiKham" DATE,
    "ngayTao" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "PhieuKham_pkey" PRIMARY KEY ("maPK")
);

-- CreateTable
CREATE TABLE "HinhAnhXQuang" (
    "maAnh" VARCHAR(20) NOT NULL,
    "maPK" VARCHAR(20) NOT NULL,
    "loaiAnh" "LoaiAnhXQuang" NOT NULL DEFAULT 'XQuang',
    "duongDan" VARCHAR(500) NOT NULL,
    "moTa" VARCHAR(255),
    "ngayChup" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "HinhAnhXQuang_pkey" PRIMARY KEY ("maAnh")
);

-- CreateTable
CREATE TABLE "ChiTietDieuTri" (
    "maCTDT" VARCHAR(20) NOT NULL,
    "maPK" VARCHAR(20) NOT NULL,
    "maThuThuat" VARCHAR(20) NOT NULL,
    "viTriRang" VARCHAR(20),
    "soLuong" INTEGER NOT NULL,
    "donGia" DECIMAL(15,2) NOT NULL,
    "thanhTien" DECIMAL(15,2) NOT NULL,
    "trangThai" "TrangThaiChiTietDieuTri" NOT NULL DEFAULT 'ChuaThucHien',
    "ghiChu" VARCHAR(255),

    CONSTRAINT "ChiTietDieuTri_pkey" PRIMARY KEY ("maCTDT")
);

-- CreateTable
CREATE TABLE "DonThuoc" (
    "maDT" VARCHAR(20) NOT NULL,
    "maPK" VARCHAR(20) NOT NULL,
    "loiDan" TEXT,
    "ngayKe" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "ngayHetHan" DATE,

    CONSTRAINT "DonThuoc_pkey" PRIMARY KEY ("maDT")
);

-- CreateTable
CREATE TABLE "ChiTietDonThuoc" (
    "maCTDThuoc" VARCHAR(20) NOT NULL,
    "maDT" VARCHAR(20) NOT NULL,
    "maThuoc" VARCHAR(20) NOT NULL,
    "soLuong" INTEGER NOT NULL,
    "donViTinh" VARCHAR(20) NOT NULL,
    "cachDung" VARCHAR(255),
    "soNgayDung" INTEGER,
    "donGia" DECIMAL(15,2) NOT NULL,

    CONSTRAINT "ChiTietDonThuoc_pkey" PRIMARY KEY ("maCTDThuoc")
);

-- CreateTable
CREATE TABLE "NhaCungCap" (
    "maNCC" VARCHAR(20) NOT NULL,
    "tenNCC" VARCHAR(150) NOT NULL,
    "loai" "LoaiNhaCungCap" NOT NULL,
    "soDienThoai" VARCHAR(15),
    "email" VARCHAR(100),
    "diaChi" VARCHAR(255),
    "nguoiLienHe" VARCHAR(100),
    "maSoThue" VARCHAR(20),
    "duNo" DECIMAL(15,2) NOT NULL DEFAULT 0,
    "ghiChu" TEXT,

    CONSTRAINT "NhaCungCap_pkey" PRIMARY KEY ("maNCC")
);

-- CreateTable
CREATE TABLE "PhieuLabo" (
    "maPL" VARCHAR(20) NOT NULL,
    "maPK" VARCHAR(20) NOT NULL,
    "maNCC" VARCHAR(20) NOT NULL,
    "maNV" VARCHAR(20) NOT NULL,
    "loaiPhucHinh" VARCHAR(100) NOT NULL,
    "mauSac" VARCHAR(50),
    "chatLieu" VARCHAR(100),
    "yeuCauKyThuat" TEXT,
    "viTriRang" VARCHAR(50),
    "ngayGui" DATE NOT NULL,
    "ngayGiaoHen" DATE,
    "ngayNhanThuc" DATE,
    "chiPhiLabo" DECIMAL(15,2) NOT NULL,
    "trangThai" "TrangThaiPhieuLabo" NOT NULL DEFAULT 'ChoGui',
    "ketQua" TEXT,

    CONSTRAINT "PhieuLabo_pkey" PRIMARY KEY ("maPL")
);

-- CreateTable
CREATE TABLE "CongNoLabo" (
    "maCNL" VARCHAR(20) NOT NULL,
    "maNCC" VARCHAR(20) NOT NULL,
    "maPL" VARCHAR(20) NOT NULL,
    "soTienNo" DECIMAL(15,2) NOT NULL,
    "ngayPhatSinh" DATE NOT NULL,
    "ngayHen" DATE,
    "ngayThu" DATE,
    "trangThai" "TrangThaiCongNo" NOT NULL DEFAULT 'ChuaThu',
    "ghiChu" TEXT,

    CONSTRAINT "CongNoLabo_pkey" PRIMARY KEY ("maCNL")
);

-- CreateTable
CREATE TABLE "ThanhToan" (
    "maTT" VARCHAR(20) NOT NULL,
    "maPK" VARCHAR(20) NOT NULL,
    "maNV" VARCHAR(20) NOT NULL,
    "tongTienDichVu" DECIMAL(15,2) NOT NULL,
    "tongTienThuoc" DECIMAL(15,2) NOT NULL,
    "tongTien" DECIMAL(15,2) NOT NULL,
    "giamGia" DECIMAL(15,2) NOT NULL DEFAULT 0,
    "lyDoGiamGia" VARCHAR(255),
    "thanhTienThuc" DECIMAL(15,2) NOT NULL,
    "daThanhToan" DECIMAL(15,2) NOT NULL DEFAULT 0,
    "conLai" DECIMAL(15,2) NOT NULL,
    "phuongThuc" "PhuongThucThanhToan" NOT NULL,
    "ngayThanhToan" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "trangThai" "TrangThaiThanhToan" NOT NULL DEFAULT 'ChuaThanhToan',
    "ghiChu" TEXT,

    CONSTRAINT "ThanhToan_pkey" PRIMARY KEY ("maTT")
);

-- CreateTable
CREATE TABLE "CongNo" (
    "maCN" VARCHAR(20) NOT NULL,
    "maTT" VARCHAR(20) NOT NULL,
    "soTienNo" DECIMAL(15,2) NOT NULL,
    "ngayPhatSinh" DATE NOT NULL,
    "ngayHen" DATE,
    "ngayThu" DATE,
    "trangThai" "TrangThaiCongNo" NOT NULL DEFAULT 'ChuaThu',
    "ghiChu" TEXT,

    CONSTRAINT "CongNo_pkey" PRIMARY KEY ("maCN")
);

-- CreateTable
CREATE TABLE "KhoanThu" (
    "maKT" SERIAL NOT NULL,
    "maKhoanThu" VARCHAR(20) NOT NULL,
    "maTT" VARCHAR(20),
    "maNV" VARCHAR(20) NOT NULL,
    "soTien" DECIMAL(15,2) NOT NULL,
    "phuongThuc" "PhuongThucThanhToan" NOT NULL,
    "ngay" DATE NOT NULL,
    "ghiChu" VARCHAR(255),

    CONSTRAINT "KhoanThu_pkey" PRIMARY KEY ("maKT")
);

-- CreateTable
CREATE TABLE "KhoanChi" (
    "maKC" SERIAL NOT NULL,
    "maKhoanChi" VARCHAR(20) NOT NULL,
    "maNV" VARCHAR(20) NOT NULL,
    "soTien" DECIMAL(15,2) NOT NULL,
    "phuongThuc" "PhuongThucThanhToan" NOT NULL,
    "ngay" DATE NOT NULL,
    "hoaDonChungTu" VARCHAR(50),
    "ghiChu" VARCHAR(255),

    CONSTRAINT "KhoanChi_pkey" PRIMARY KEY ("maKC")
);

-- CreateTable
CREATE TABLE "VatTieu" (
    "maVT" VARCHAR(20) NOT NULL,
    "maNhom" VARCHAR(20),
    "maNCC" VARCHAR(20),
    "tenVT" VARCHAR(150) NOT NULL,
    "donViTinh" VARCHAR(20) NOT NULL,
    "tonKho" INTEGER NOT NULL DEFAULT 0,
    "tonToiThieu" INTEGER NOT NULL,
    "giaNhap" DECIMAL(15,2) NOT NULL,
    "viTriLuu" VARCHAR(100),
    "hanSuDung" DATE,

    CONSTRAINT "VatTieu_pkey" PRIMARY KEY ("maVT")
);

-- CreateTable
CREATE TABLE "PhieuNhapKho" (
    "maNK" VARCHAR(20) NOT NULL,
    "maNV" VARCHAR(20) NOT NULL,
    "maNCC" VARCHAR(20),
    "ngayNhap" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "soHoaDon" VARCHAR(50),
    "tongGiaTri" DECIMAL(15,2) NOT NULL,
    "ghiChu" TEXT,

    CONSTRAINT "PhieuNhapKho_pkey" PRIMARY KEY ("maNK")
);

-- CreateTable
CREATE TABLE "ChiTietNhapKho" (
    "maCTNK" VARCHAR(20) NOT NULL,
    "maNK" VARCHAR(20) NOT NULL,
    "maVT" VARCHAR(20) NOT NULL,
    "soLuong" INTEGER NOT NULL,
    "donGia" DECIMAL(15,2) NOT NULL,
    "thanhTien" DECIMAL(15,2) NOT NULL,
    "hanSuDung" DATE,

    CONSTRAINT "ChiTietNhapKho_pkey" PRIMARY KEY ("maCTNK")
);

-- CreateTable
CREATE TABLE "PhieuXuatKho" (
    "maXK" VARCHAR(20) NOT NULL,
    "maNV" VARCHAR(20) NOT NULL,
    "maPK" VARCHAR(20),
    "ngayXuat" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "lyDo" "LyDoXuatKho" NOT NULL,
    "ghiChu" TEXT,

    CONSTRAINT "PhieuXuatKho_pkey" PRIMARY KEY ("maXK")
);

-- CreateTable
CREATE TABLE "ChiTietXuatKho" (
    "maCTXK" VARCHAR(20) NOT NULL,
    "maXK" VARCHAR(20) NOT NULL,
    "maVT" VARCHAR(20) NOT NULL,
    "soLuong" INTEGER NOT NULL,
    "donGia" DECIMAL(15,2) NOT NULL,
    "ghiChu" VARCHAR(255),

    CONSTRAINT "ChiTietXuatKho_pkey" PRIMARY KEY ("maCTXK")
);

-- CreateIndex
CREATE UNIQUE INDEX "TaiKhoan_tenDangNhap_key" ON "TaiKhoan"("tenDangNhap");

-- CreateIndex
CREATE UNIQUE INDEX "NhanVien_maTK_key" ON "NhanVien"("maTK");

-- CreateIndex
CREATE UNIQUE INDEX "CauHinhHeThong_tenCauHinh_key" ON "CauHinhHeThong"("tenCauHinh");

-- CreateIndex
CREATE UNIQUE INDEX "BenhNhan_maTK_key" ON "BenhNhan"("maTK");

-- CreateIndex
CREATE UNIQUE INDEX "CongNo_maTT_key" ON "CongNo"("maTT");

-- AddForeignKey
ALTER TABLE "NhanVien" ADD CONSTRAINT "NhanVien_maTK_fkey" FOREIGN KEY ("maTK") REFERENCES "TaiKhoan"("maTK") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PhanQuyen" ADD CONSTRAINT "PhanQuyen_maTK_fkey" FOREIGN KEY ("maTK") REFERENCES "TaiKhoan"("maTK") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "BenhNhan" ADD CONSTRAINT "BenhNhan_maTK_fkey" FOREIGN KEY ("maTK") REFERENCES "TaiKhoan"("maTK") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TienSuBenh" ADD CONSTRAINT "TienSuBenh_maBN_fkey" FOREIGN KEY ("maBN") REFERENCES "BenhNhan"("maBN") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TienSuBenh" ADD CONSTRAINT "TienSuBenh_nguoiGhi_fkey" FOREIGN KEY ("nguoiGhi") REFERENCES "NhanVien"("maNV") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "HoSoRang" ADD CONSTRAINT "HoSoRang_maBN_fkey" FOREIGN KEY ("maBN") REFERENCES "BenhNhan"("maBN") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "HoSoRang" ADD CONSTRAINT "HoSoRang_maNV_fkey" FOREIGN KEY ("maNV") REFERENCES "NhanVien"("maNV") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "LichHen" ADD CONSTRAINT "LichHen_maBN_fkey" FOREIGN KEY ("maBN") REFERENCES "BenhNhan"("maBN") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "LichHen" ADD CONSTRAINT "LichHen_maNV_fkey" FOREIGN KEY ("maNV") REFERENCES "NhanVien"("maNV") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ThongBaoLichHen" ADD CONSTRAINT "ThongBaoLichHen_maLH_fkey" FOREIGN KEY ("maLH") REFERENCES "LichHen"("maLH") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MauDonThuoc" ADD CONSTRAINT "MauDonThuoc_maNV_fkey" FOREIGN KEY ("maNV") REFERENCES "NhanVien"("maNV") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PhieuKham" ADD CONSTRAINT "PhieuKham_maBN_fkey" FOREIGN KEY ("maBN") REFERENCES "BenhNhan"("maBN") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PhieuKham" ADD CONSTRAINT "PhieuKham_maNV_fkey" FOREIGN KEY ("maNV") REFERENCES "NhanVien"("maNV") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PhieuKham" ADD CONSTRAINT "PhieuKham_maLH_fkey" FOREIGN KEY ("maLH") REFERENCES "LichHen"("maLH") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "HinhAnhXQuang" ADD CONSTRAINT "HinhAnhXQuang_maPK_fkey" FOREIGN KEY ("maPK") REFERENCES "PhieuKham"("maPK") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ChiTietDieuTri" ADD CONSTRAINT "ChiTietDieuTri_maPK_fkey" FOREIGN KEY ("maPK") REFERENCES "PhieuKham"("maPK") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ChiTietDieuTri" ADD CONSTRAINT "ChiTietDieuTri_maThuThuat_fkey" FOREIGN KEY ("maThuThuat") REFERENCES "DanhMucThuThuat"("maThuThuat") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DonThuoc" ADD CONSTRAINT "DonThuoc_maPK_fkey" FOREIGN KEY ("maPK") REFERENCES "PhieuKham"("maPK") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ChiTietDonThuoc" ADD CONSTRAINT "ChiTietDonThuoc_maDT_fkey" FOREIGN KEY ("maDT") REFERENCES "DonThuoc"("maDT") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ChiTietDonThuoc" ADD CONSTRAINT "ChiTietDonThuoc_maThuoc_fkey" FOREIGN KEY ("maThuoc") REFERENCES "DanhMucThuoc"("maThuoc") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PhieuLabo" ADD CONSTRAINT "PhieuLabo_maPK_fkey" FOREIGN KEY ("maPK") REFERENCES "PhieuKham"("maPK") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PhieuLabo" ADD CONSTRAINT "PhieuLabo_maNCC_fkey" FOREIGN KEY ("maNCC") REFERENCES "NhaCungCap"("maNCC") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PhieuLabo" ADD CONSTRAINT "PhieuLabo_maNV_fkey" FOREIGN KEY ("maNV") REFERENCES "NhanVien"("maNV") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CongNoLabo" ADD CONSTRAINT "CongNoLabo_maNCC_fkey" FOREIGN KEY ("maNCC") REFERENCES "NhaCungCap"("maNCC") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CongNoLabo" ADD CONSTRAINT "CongNoLabo_maPL_fkey" FOREIGN KEY ("maPL") REFERENCES "PhieuLabo"("maPL") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ThanhToan" ADD CONSTRAINT "ThanhToan_maPK_fkey" FOREIGN KEY ("maPK") REFERENCES "PhieuKham"("maPK") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ThanhToan" ADD CONSTRAINT "ThanhToan_maNV_fkey" FOREIGN KEY ("maNV") REFERENCES "NhanVien"("maNV") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CongNo" ADD CONSTRAINT "CongNo_maTT_fkey" FOREIGN KEY ("maTT") REFERENCES "ThanhToan"("maTT") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "KhoanThu" ADD CONSTRAINT "KhoanThu_maKhoanThu_fkey" FOREIGN KEY ("maKhoanThu") REFERENCES "DanhMucKhoanThu"("maKhoanThu") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "KhoanThu" ADD CONSTRAINT "KhoanThu_maTT_fkey" FOREIGN KEY ("maTT") REFERENCES "ThanhToan"("maTT") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "KhoanThu" ADD CONSTRAINT "KhoanThu_maNV_fkey" FOREIGN KEY ("maNV") REFERENCES "NhanVien"("maNV") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "KhoanChi" ADD CONSTRAINT "KhoanChi_maKhoanChi_fkey" FOREIGN KEY ("maKhoanChi") REFERENCES "DanhMucKhoanChi"("maKhoanChi") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "KhoanChi" ADD CONSTRAINT "KhoanChi_maNV_fkey" FOREIGN KEY ("maNV") REFERENCES "NhanVien"("maNV") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "VatTieu" ADD CONSTRAINT "VatTieu_maNhom_fkey" FOREIGN KEY ("maNhom") REFERENCES "DanhMucVatTieu"("maNhom") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "VatTieu" ADD CONSTRAINT "VatTieu_maNCC_fkey" FOREIGN KEY ("maNCC") REFERENCES "NhaCungCap"("maNCC") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PhieuNhapKho" ADD CONSTRAINT "PhieuNhapKho_maNV_fkey" FOREIGN KEY ("maNV") REFERENCES "NhanVien"("maNV") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PhieuNhapKho" ADD CONSTRAINT "PhieuNhapKho_maNCC_fkey" FOREIGN KEY ("maNCC") REFERENCES "NhaCungCap"("maNCC") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ChiTietNhapKho" ADD CONSTRAINT "ChiTietNhapKho_maNK_fkey" FOREIGN KEY ("maNK") REFERENCES "PhieuNhapKho"("maNK") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ChiTietNhapKho" ADD CONSTRAINT "ChiTietNhapKho_maVT_fkey" FOREIGN KEY ("maVT") REFERENCES "VatTieu"("maVT") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PhieuXuatKho" ADD CONSTRAINT "PhieuXuatKho_maNV_fkey" FOREIGN KEY ("maNV") REFERENCES "NhanVien"("maNV") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PhieuXuatKho" ADD CONSTRAINT "PhieuXuatKho_maPK_fkey" FOREIGN KEY ("maPK") REFERENCES "PhieuKham"("maPK") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ChiTietXuatKho" ADD CONSTRAINT "ChiTietXuatKho_maXK_fkey" FOREIGN KEY ("maXK") REFERENCES "PhieuXuatKho"("maXK") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ChiTietXuatKho" ADD CONSTRAINT "ChiTietXuatKho_maVT_fkey" FOREIGN KEY ("maVT") REFERENCES "VatTieu"("maVT") ON DELETE RESTRICT ON UPDATE CASCADE;
