import { Module } from '@nestjs/common';
import { SSEController } from './sse.controller';
import { ItemsModule } from '../../items/items.module';

@Module({
  imports: [ItemsModule],
  controllers: [SSEController],
})
export class SSEModule {}


