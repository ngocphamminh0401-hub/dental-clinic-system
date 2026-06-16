-- AlterTable
ALTER TABLE "NhanVien" ADD COLUMN     "maPin" VARCHAR(10);

-- Set a default PIN for existing manager (admin) accounts
UPDATE "NhanVien" SET "maPin" = '0000'
WHERE "maTK" IN (SELECT "maTK" FROM "TaiKhoan" WHERE "vaiTro" = 'admin');
