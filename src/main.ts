import { NestFactory } from '@nestjs/core';
import { ValidationPipe, VersioningType } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AppModule } from './app.module.js';
import { HttpExceptionFilter } from './common/filters/http-exception.filter.js';
import { LoggingInterceptor, ResponseInterceptor } from './common/intereceptors/http.interceptor.js';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.setGlobalPrefix('api');
  app.enableVersioning({ type: VersioningType.URI,
    defaultVersion: '1' });
  app.useGlobalPipes(new ValidationPipe({
    whitelist: true, forbidNonWhitelisted: true,
    transform: true,
  }));
  const config = new DocumentBuilder()
    .setTitle('SmartLibrary API')
    .setDescription('Gestion de bibliothèque')
    .setVersion('1.0').addBearerAuth().build();
  SwaggerModule.setup('docs', app,
    SwaggerModule.createDocument(app, config));
    app.useGlobalFilters(new HttpExceptionFilter())
    app.useGlobalInterceptors(new LoggingInterceptor(),
      new ResponseInterceptor());
  await app.listen(Number(app.get(ConfigService)
    .get('PROJECT_PORT', 3000)), '0.0.0.0');
}
bootstrap();