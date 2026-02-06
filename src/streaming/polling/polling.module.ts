import { Module } from '@nestjs/common';
import { PollingController } from './polling.controller';
import { ItemsModule } from '../../items/items.module';

@Module({
  imports: [ItemsModule],
  controllers: [PollingController],
})
export class PollingModule {}


