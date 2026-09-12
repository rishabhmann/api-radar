import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import 'dotenv/config';
import { ValidationPipe } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true, // strips any fields not defined in the DTO
      forbidNonWhitelisted: true, // rejects the request if extra fields are sent
      transform: true, // auto-converts payloads into DTO class instances
    }),
  );

  const config = new DocumentBuilder()
    .setTitle('API Radar')
    .setDescription('A directory + uptime monitor for public APIs')
    .setVersion('1.0')
    .addBearerAuth() // 👈 lets Swagger UI send an Authorization header
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api/docs', app, document);

  await app.listen(process.env.PORT ?? 3000);
}

bootstrap().catch((e) => console.log('Error in startup server', e));
