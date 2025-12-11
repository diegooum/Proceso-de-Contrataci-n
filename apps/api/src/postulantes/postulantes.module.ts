import { Module } from '@nestjs/common';
import { PostulantesService } from './postulantes.service';
import { PostulantesController } from './postulantes.controller';
import { PrismaService } from '../prisma.service';

@Module({
  controllers: [PostulantesController],
  providers: [PostulantesService, PrismaService],
})
export class PostulantesModule {}