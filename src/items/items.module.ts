import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ItemsController, LogsController } from './items.controller';
import { ItemsService } from './items.service';
import { Item } from '../item.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Item])],
  controllers: [ItemsController, LogsController],
  providers: [ItemsService],
  exports: [ItemsService],
})
export class ItemsModule {}
