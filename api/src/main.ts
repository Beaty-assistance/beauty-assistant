import { StandardSchemaValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import type { NestExpressApplication } from '@nestjs/platform-express';
import cookieParser from 'cookie-parser';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);

  // Behind a proxy (Railway), take the client IP from X-Forwarded-For so rate limits are per user.
  // Only trust as many hops as there are proxies, or a client could fake its IP with that header.
  const config = app.get(ConfigService);
  const trustProxy =
    config.get<number>('TRUST_PROXY') ?? (process.env.NODE_ENV === 'production' ? 1 : 0);
  app.set('trust proxy', trustProxy);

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