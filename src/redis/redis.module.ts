import { Module, Global } from '@nestjs/common';
import { CacheModule } from '@nestjs/cache-manager';
import { getRedisConfig } from './redis.config';
import { RedisService } from './redis.service';
import { RedisExampleController } from './redis-example.controller';
import { ItemsModule } from '../items/items.module';

@Global()
@Module({
  imports: [
    CacheModule.registerAsync({
      useFactory: getRedisConfig,
      isGlobal: true,
    }),
    ItemsModule,
  ],
  controllers: [RedisExampleController],
  providers: [RedisService],
  exports: [RedisService],
})
export class RedisModule {}
