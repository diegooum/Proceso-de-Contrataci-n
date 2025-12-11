/*
  Warnings:

  - You are about to drop the `VacantePostulacion` table. If the table is not empty, all the data it contains will be lost.

*/
-- CreateEnum
CREATE TYPE "public"."EstadoVacante" AS ENUM ('ABIERTA', 'PAUSADA', 'CERRADA');

-- CreateEnum
CREATE TYPE "public"."EstadoPostulacion" AS ENUM ('NUEVO', 'REVISION', 'ENTREVISTA', 'PRUEBA', 'OFERTA', 'CONTRATADO', 'DESCARTADO');

-- DropForeignKey
ALTER TABLE "public"."VacantePostulacion" DROP CONSTRAINT "VacantePostulacion_userId_fkey";

-- DropForeignKey
ALTER TABLE "public"."VacantePostulacion" DROP CONSTRAINT "VacantePostulacion_vacanteId_fkey";

-- AlterTable
ALTER TABLE "public"."Vacante" ADD COLUMN     "estado" "public"."EstadoVacante" NOT NULL DEFAULT 'ABIERTA';

-- DropTable
DROP TABLE "public"."VacantePostulacion";

-- DropEnum
DROP TYPE "public"."Estado";

-- CreateTable
CREATE TABLE "public"."Postulante" (
    "id" TEXT NOT NULL,
    "nombre" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "telefono" TEXT,
    "cvUrl" TEXT,
    "linkedin" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Postulante_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."Postulacion" (
    "id" TEXT NOT NULL,
    "fecha" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "estado" "public"."EstadoPostulacion" NOT NULL DEFAULT 'NUEVO',
    "vacanteId" TEXT NOT NULL,
    "postulanteId" TEXT NOT NULL,

    CONSTRAINT "Postulacion_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."Entrevista" (
    "id" TEXT NOT NULL,
    "fecha" TIMESTAMP(3) NOT NULL,
    "linkReunion" TEXT,
    "notas" TEXT,
    "realizada" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "postulacionId" TEXT NOT NULL,

    CONSTRAINT "Entrevista_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Postulante_email_key" ON "public"."Postulante"("email");

-- CreateIndex
CREATE INDEX "Postulacion_vacanteId_idx" ON "public"."Postulacion"("vacanteId");

-- CreateIndex
CREATE UNIQUE INDEX "Postulacion_vacanteId_postulanteId_key" ON "public"."Postulacion"("vacanteId", "postulanteId");

-- AddForeignKey
ALTER TABLE "public"."Postulacion" ADD CONSTRAINT "Postulacion_vacanteId_fkey" FOREIGN KEY ("vacanteId") REFERENCES "public"."Vacante"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."Postulacion" ADD CONSTRAINT "Postulacion_postulanteId_fkey" FOREIGN KEY ("postulanteId") REFERENCES "public"."Postulante"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."Entrevista" ADD CONSTRAINT "Entrevista_postulacionId_fkey" FOREIGN KEY ("postulacionId") REFERENCES "public"."Postulacion"("id") ON DELETE CASCADE ON UPDATE CASCADE;
