import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { Logger, ValidationPipe } from '@nestjs/common'; // Importamos Logger
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';

async function bootstrap() {
  // Mantenemos tu configuración original
  const app = await NestFactory.create(AppModule, { cors: true });
  const logger = new Logger('Bootstrap'); // Inicializamos el logger

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
    }),
  );

  // Mantenemos tu configuración de CORS para el frontend
  app.enableCors({
    origin: 'http://localhost:5173',
    credentials: true,
  });

  // Mantenemos tus títulos y descripción
  const config = new DocumentBuilder()
    .setTitle('Contratacion API')
    .setDescription('CRUD de contratacion de personal')
    .setVersion('1.0')
    .addBearerAuth() // Se agrega soporte para Bearer Authentication
    .build();
    
  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api/docs', app, document);

  await app.listen(3000);

  // --- AQUI ESTÁN LOS LINKS PARA LA CONSOLA ---
  logger.log(`🚀 Application is running on: http://localhost:3000`);
  logger.log(`📄 Swagger docs available at: http://localhost:3000/api/docs`);
}
bootstrap();