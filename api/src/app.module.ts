import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from './auth/auth.module';
import { validateEnv } from './config/env';
import { UserModule } from './user/user.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true, validate: validateEnv }),
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        type: 'postgres',
        url: config.get<string>('DATABASE_URL'),
        ssl:
          config.get('DB_SSL') === 'true'
            ? { rejectUnauthorized: false }
            : false,
        // uuid columns use the built-in gen_random_uuid() (Postgres 13+), no uuid-ossp extension needed.
        uuidExtension: 'pgcrypto',
        autoLoadEntities: true,
        synchronize: true, // тільки на старті, див. примітку нижче
      }),
    }),
    UserModule,
    AuthModule,
  ],
})
export class AppModule {}