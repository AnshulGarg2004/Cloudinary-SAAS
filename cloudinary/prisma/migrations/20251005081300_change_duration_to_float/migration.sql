/*
  Warnings:

  - You are about to drop the column `descriiption` on the `video` table. All the data in the column will be lost.
  - Changed the type of `duration` on the `video` table. No cast exists, the column would be dropped and recreated, which cannot be done if there is data, since the column is required.

*/
-- AlterTable
ALTER TABLE "video" DROP COLUMN "descriiption",
ADD COLUMN     "description" TEXT,
DROP COLUMN "duration",
ADD COLUMN     "duration" DOUBLE PRECISION NOT NULL,
ALTER COLUMN "updatedAt" DROP DEFAULT;
