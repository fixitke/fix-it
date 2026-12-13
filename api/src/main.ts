import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { HttpErrorFilter } from './common/http-error.filter';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.setGlobalPrefix('api');

  // FRONTEND_URL can hold several URLs separated by commas
  const allowed = [
    'http://localhost:5173',
    ...(process.env.FRONTEND_URL?.split(',').map((u) => u.trim()) ?? []),
  ];
  app.enableCors({ origin: allowed });

  app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
  app.useGlobalFilters(new HttpErrorFilter());

  await app.listen(process.env.PORT ?? 3000);
}
bootstrap();