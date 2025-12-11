-- DropForeignKey
ALTER TABLE "public"."VacantePostulacion" DROP CONSTRAINT "VacantePostulacion_userId_fkey";

-- DropForeignKey
ALTER TABLE "public"."VacantePostulacion" DROP CONSTRAINT "VacantePostulacion_vacanteId_fkey";

-- CreateIndex
CREATE INDEX "VacantePostulacion_userId_idx" ON "public"."VacantePostulacion"("userId");

-- CreateIndex
CREATE INDEX "VacantePostulacion_vacanteId_idx" ON "public"."VacantePostulacion"("vacanteId");

-- AddForeignKey
ALTER TABLE "public"."VacantePostulacion" ADD CONSTRAINT "VacantePostulacion_vacanteId_fkey" FOREIGN KEY ("vacanteId") REFERENCES "public"."Vacante"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."VacantePostulacion" ADD CONSTRAINT "VacantePostulacion_userId_fkey" FOREIGN KEY ("userId") REFERENCES "public"."User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
