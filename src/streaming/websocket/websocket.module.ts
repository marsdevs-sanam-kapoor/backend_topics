import { Module } from '@nestjs/common';
import { ItemsWebSocketGateway } from './websocket.gateway';
import { ItemsModule } from '../../items/items.module';

@Module({
  imports: [ItemsModule],
  providers: [ItemsWebSocketGateway],
  exports: [ItemsWebSocketGateway],
})
export class WebSocketModule {}
