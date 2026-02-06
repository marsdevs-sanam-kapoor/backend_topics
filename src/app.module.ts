import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { APP_GUARD } from '@nestjs/core';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { getDatabaseConfig } from './database.config';
import { ItemsModule } from './items/items.module';
import { WebSocketModule } from './streaming/websocket/websocket.module';
import { PollingModule } from './streaming/polling/polling.module';
import { SSEModule } from './streaming/sse/sse.module';
import { HttpStreamModule } from './streaming/http-stream/http-stream.module';
import { RedisModule } from './redis/redis.module';
import { JwtAuthModule } from './jwt/jwt.module';
import { JwtAuthGuard } from './jwt/jwt-auth.guard';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),
    TypeOrmModule.forRoot(getDatabaseConfig()),
    RedisModule,
    JwtAuthModule,
    ItemsModule,
    WebSocketModule,
    PollingModule,
    SSEModule,
    HttpStreamModule,
  ],
  controllers: [AppController],
  providers: [
    AppService,
    // {
    //   provide: APP_GUARD,
    //   useClass: JwtAuthGuard,
    // },
  ],
})
export class AppModule {}
