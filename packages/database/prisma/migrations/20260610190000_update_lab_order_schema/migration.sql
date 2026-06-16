-- AlterEnum
BEGIN;
CREATE TYPE "TrangThaiPhieuLabo_new" AS ENUM ('DRAFT', 'SENT', 'PROCESSING', 'RECEIVED', 'COMPLETED', 'CANCELLED');
ALTER TABLE "public"."PhieuLabo" ALTER COLUMN "trangThai" DROP DEFAULT;
ALTER TABLE "PhieuLabo" ALTER COLUMN "trangThai" TYPE "TrangThaiPhieuLabo_new" USING ("trangThai"::text::"TrangThaiPhieuLabo_new");
ALTER TYPE "TrangThaiPhieuLabo" RENAME TO "TrangThaiPhieuLabo_old";
ALTER TYPE "TrangThaiPhieuLabo_new" RENAME TO "TrangThaiPhieuLabo";
DROP TYPE "public"."TrangThaiPhieuLabo_old";
ALTER TABLE "PhieuLabo" ALTER COLUMN "trangThai" SET DEFAULT 'DRAFT';
COMMIT;

-- AlterTable
ALTER TABLE "PhieuLabo" ADD COLUMN     "maBaoHanh" VARCHAR(50),
DROP COLUMN "viTriRang",
ADD COLUMN     "viTriRang" TEXT[] DEFAULT ARRAY[]::TEXT[];
