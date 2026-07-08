import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';
import { ExecutionTimeInterceptor } from './interceptor';
import { NestExpressApplication } from '@nestjs/platform-express';

export async function createNestApp() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);
  app.useGlobalInterceptors(new ExecutionTimeInterceptor());
  app.setGlobalPrefix('api');
  app.useGlobalPipes(new ValidationPipe({ whitelist: true }));
  app.enableCors();
  return app;
}

async function bootstrap() {
  const app = await createNestApp();
  await app.listen(process.env.PORT || 3000, process.env.API_IP || '0.0.0.0');
  console.log(`API_IDI RUNNING PORT: ${process.env.PORT || 3000} IP ${process.env.API_IP || '0.0.0.0'}`);
}

bootstrap();
