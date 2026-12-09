import { StandardSchemaValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import cookieParser from 'cookie-parser';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.use(cookieParser());
  // Validates every @Body({ schema }) / @Query({ schema }) / @Param({ schema }) with its zod schema.
  app.useGlobalPipes(new StandardSchemaValidationPipe());

  app.enableCors({
    origin: process.env.FRONTEND_URL?.split(',') ?? 'http://localhost:3000',
    // Lets the web client send and receive the auth cookies.
    credentials: true,
  });

  await app.listen(process.env.PORT ?? 3001, '0.0.0.0');
}
void bootstrap();