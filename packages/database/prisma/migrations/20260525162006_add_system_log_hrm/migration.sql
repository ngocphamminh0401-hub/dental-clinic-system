-- CreateEnum
CREATE TYPE "CaLamViec" AS ENUM ('SANG', 'CHIEU', 'TOI', 'FULL_DAY');

-- CreateEnum
CREATE TYPE "TrangThaiLich" AS ENUM ('DaNhan', 'XinNghi', 'VangMat');

-- CreateEnum
CREATE TYPE "TrangThaiChamCong" AS ENUM ('HopLe', 'DiMuon', 'VeSom');

-- CreateEnum
CREATE TYPE "LoaiPhep" AS ENUM ('PhepNam', 'PhepBenh', 'KhongLuong');

-- CreateEnum
CREATE TYPE "TrangThaiDuyetPhep" AS ENUM ('ChoDuyet', 'DaDuyet', 'TuChoi');

-- AlterTable
ALTER TABLE "NhanVien" ADD COLUMN     "luongCoBan" DECIMAL(15,2) DEFAULT 0,
ADD COLUMN     "phanTramHoaHong" DECIMAL(5,2) DEFAULT 0;

-- CreateTable
CREATE TABLE "SystemLog" (
    "id" TEXT NOT NULL,
    "maTK" VARCHAR(20),
    "action" VARCHAR(20) NOT NULL,
    "entity" VARCHAR(100) NOT NULL,
    "details" JSONB,
    "timestamp" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "ipAddress" VARCHAR(50),

    CONSTRAINT "SystemLog_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "LichLamViec" (
    "maLich" VARCHAR(20) NOT NULL,
    "maNV" VARCHAR(20) NOT NULL,
    "ngayLamViec" DATE NOT NULL,
    "caLamViec" "CaLamViec" NOT NULL,
    "trangThai" "TrangThaiLich" NOT NULL DEFAULT 'DaNhan',
    "ghiChu" VARCHAR(255),

    CONSTRAINT "LichLamViec_pkey" PRIMARY KEY ("maLich")
);

-- CreateTable
CREATE TABLE "ChamCong" (
    "maCC" VARCHAR(20) NOT NULL,
    "maNV" VARCHAR(20) NOT NULL,
    "ngayChamCong" DATE NOT NULL,
    "gioVao" TIMESTAMP(3),
    "gioRa" TIMESTAMP(3),
    "trangThai" "TrangThaiChamCong" NOT NULL DEFAULT 'HopLe',
    "ghiChu" VARCHAR(255),

    CONSTRAINT "ChamCong_pkey" PRIMARY KEY ("maCC")
);

-- CreateTable
CREATE TABLE "NgayPhep" (
    "maNP" VARCHAR(20) NOT NULL,
    "maNV" VARCHAR(20) NOT NULL,
    "loaiPhep" "LoaiPhep" NOT NULL,
    "tuNgay" DATE NOT NULL,
    "denNgay" DATE NOT NULL,
    "lyDo" TEXT,
    "trangThaiDuyet" "TrangThaiDuyetPhep" NOT NULL DEFAULT 'ChoDuyet',
    "ngayNop" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "nguoiDuyet" VARCHAR(20),

    CONSTRAINT "NgayPhep_pkey" PRIMARY KEY ("maNP")
);

-- CreateIndex
CREATE UNIQUE INDEX "LichLamViec_maNV_ngayLamViec_key" ON "LichLamViec"("maNV", "ngayLamViec");

-- AddForeignKey
ALTER TABLE "SystemLog" ADD CONSTRAINT "SystemLog_maTK_fkey" FOREIGN KEY ("maTK") REFERENCES "TaiKhoan"("maTK") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "LichLamViec" ADD CONSTRAINT "LichLamViec_maNV_fkey" FOREIGN KEY ("maNV") REFERENCES "NhanVien"("maNV") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ChamCong" ADD CONSTRAINT "ChamCong_maNV_fkey" FOREIGN KEY ("maNV") REFERENCES "NhanVien"("maNV") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "NgayPhep" ADD CONSTRAINT "NgayPhep_maNV_fkey" FOREIGN KEY ("maNV") REFERENCES "NhanVien"("maNV") ON DELETE RESTRICT ON UPDATE CASCADE;
