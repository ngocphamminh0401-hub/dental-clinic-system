/*
  Warnings:

  - The `tinhTrang` column on the `HoSoRang` table would be dropped and recreated. This will lead to data loss if there is data in the column.
  - A unique constraint covering the columns `[maBN,viTriRang]` on the table `HoSoRang` will be added. If there are existing duplicate values, this will fail.

*/
-- CreateEnum
CREATE TYPE "TinhTrangRang" AS ENUM ('BinhThuong', 'Sau', 'Tram', 'Mat', 'BocSu', 'Khac');

-- AlterTable
ALTER TABLE "HoSoRang" DROP COLUMN "tinhTrang",
ADD COLUMN     "tinhTrang" "TinhTrangRang" NOT NULL DEFAULT 'BinhThuong',
ALTER COLUMN "ngayCapNhat" SET DEFAULT CURRENT_TIMESTAMP,
ALTER COLUMN "ngayCapNhat" SET DATA TYPE TIMESTAMP(3);

-- CreateIndex
CREATE UNIQUE INDEX "HoSoRang_maBN_viTriRang_key" ON "HoSoRang"("maBN", "viTriRang");
