/*
  Warnings:

  - You are about to drop the `Postulacion` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `Postulante` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropForeignKey
ALTER TABLE "public"."Postulacion" DROP CONSTRAINT "Postulacion_postulanteId_fkey";

-- DropForeignKey
ALTER TABLE "public"."Postulacion" DROP CONSTRAINT "Postulacion_vacanteId_fkey";

-- DropForeignKey
ALTER TABLE "public"."Postulante" DROP CONSTRAINT "Postulante_userId_fkey";

-- AlterTable
ALTER TABLE "public"."User" ADD COLUMN     "cvUrl" TEXT,
ADD COLUMN     "telefono" TEXT;

-- DropTable
DROP TABLE "public"."Postulacion";

-- DropTable
DROP TABLE "public"."Postulante";

-- CreateTable
CREATE TABLE "public"."VacantePostulacion" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "vacanteId" TEXT NOT NULL,
    "fechaPostulacion" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "estado" "public"."Estado" NOT NULL DEFAULT 'PENDIENTE',

    CONSTRAINT "VacantePostulacion_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "public"."VacantePostulacion" ADD CONSTRAINT "VacantePostulacion_vacanteId_fkey" FOREIGN KEY ("vacanteId") REFERENCES "public"."Vacante"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."VacantePostulacion" ADD CONSTRAINT "VacantePostulacion_userId_fkey" FOREIGN KEY ("userId") REFERENCES "public"."User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
