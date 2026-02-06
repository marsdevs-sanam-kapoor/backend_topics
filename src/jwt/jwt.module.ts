import { Module, Global } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { getJwtConfig } from './jwt.config';
import { JwtStrategy } from './jwt.strategy';
import { AppJwtService } from './jwt.service';

@Global()
@Module({
  imports: [
    PassportModule.register({ defaultStrategy: 'jwt' }),
    JwtModule.registerAsync({
      useFactory: getJwtConfig,
    }),
  ],
  providers: [JwtStrategy, AppJwtService],
  exports: [AppJwtService, JwtModule, PassportModule],
})
export class JwtAuthModule {}
