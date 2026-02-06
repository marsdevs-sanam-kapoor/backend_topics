import { Module } from '@nestjs/common';
import { HttpStreamController } from './http-stream.controller';
import { ItemsModule } from '../../items/items.module';

@Module({
  imports: [ItemsModule],
  controllers: [HttpStreamController],
})
export class HttpStreamModule {}
