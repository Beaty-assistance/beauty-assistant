import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UserModule } from '../user/user.module';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { UserSession } from './session/session.entity';
import { SessionRepository } from './session/session.repository';
import { SessionService } from './session/session.service';
import { JwtRefreshStrategy, JwtStrategy } from './strategies';

@Module({
  imports: [
    UserModule,
    PassportModule,
    // Secrets and TTLs are passed per call in SessionService, as in opduel.
    JwtModule.register({}),
    TypeOrmModule.forFeature([UserSession]),
  ],
  controllers: [AuthController],
  providers: [AuthService, SessionService, SessionRepository, JwtStrategy, JwtRefreshStrategy],
  exports: [AuthService, SessionService],
})
export class AuthModule {}
