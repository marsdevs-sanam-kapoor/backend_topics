import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  OnGatewayConnection,
  OnGatewayDisconnect,
  MessageBody,
  ConnectedSocket,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { Injectable } from '@nestjs/common';
import { ItemsService } from '../../items/items.service';

/**
 * WebSocket Gateway for Real-time Item Streaming
 *
 * Use Cases:
 * - Real-time chat applications
 * - Live collaboration tools
 * - Gaming applications
 * - Live dashboards with bidirectional communication
 * - Trading platforms
 * - Real-time notifications with client acknowledgment
 *
 * Connection: ws://localhost:3000/stream
 */
@Injectable()
@WebSocketGateway({
  cors: {
    origin: '*',
  },
  namespace: '/stream',
})
export class ItemsWebSocketGateway
  implements OnGatewayConnection, OnGatewayDisconnect
{
  @WebSocketServer()
  server: Server;

  private activeStreams = new Map<string, NodeJS.Timeout>();

  constructor(private readonly itemsService: ItemsService) {}

  handleConnection(client: Socket) {
    console.log(`Client connected: ${client.id}`);
    client.emit('connected', { message: 'Connected to WebSocket server' });
  }

  handleDisconnect(client: Socket) {
    console.log(`Client disconnected: ${client.id}`);
    // Stop any active streams for this client
    const streamId = client.id;
    const interval = this.activeStreams.get(streamId);
    if (interval) {
      clearInterval(interval);
      this.activeStreams.delete(streamId);
    }
  }

  /**
   * Start streaming items periodically
   *
   * Use Case: Real-time data feeds, live updates, monitoring dashboards
   *
   * @param data - { limit?: number, interval?: number }
   *   - limit: Number of items per update (default: 10)
   *   - interval: Update interval in milliseconds (default: 2000)
   */
  @SubscribeMessage('start-items-stream')
  handleStartStream(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { limit?: number; interval?: number },
  ) {
    const limit = data?.limit || 10;
    const intervalMs = data?.interval || 2000; // Default 2 seconds

    // Stop existing stream if any
    const existingInterval = this.activeStreams.get(client.id);
    if (existingInterval) {
      clearInterval(existingInterval);
    }

    // Start streaming items
    const streamInterval = setInterval(async () => {
      try {
        const result = await this.itemsService.findByPage(1, limit);
        client.emit('items-stream', {
          timestamp: new Date().toISOString(),
          data: result.items,
          pagination: result.pagination,
        });
      } catch (error) {
        client.emit('stream-error', {
          error: 'Failed to fetch items',
          message: error instanceof Error ? error.message : 'Unknown error',
        });
      }
    }, intervalMs);

    this.activeStreams.set(client.id, streamInterval);
    client.emit('stream-started', {
      message: 'Items stream started',
      interval: intervalMs,
      limit,
    });
  }

  @SubscribeMessage('stop-items-stream')
  handleStopStream(@ConnectedSocket() client: Socket) {
    const streamId = client.id;
    const interval = this.activeStreams.get(streamId);
    if (interval) {
      clearInterval(interval);
      this.activeStreams.delete(streamId);
      client.emit('stream-stopped', { message: 'Items stream stopped' });
    } else {
      client.emit('stream-error', { error: 'No active stream found' });
    }
  }

  /**
   * Get items once (request-response pattern)
   *
   * Use Case: On-demand data fetching, initial page load, user-triggered refreshes
   *
   * @param data - { page?: number, limit?: number }
   */
  @SubscribeMessage('get-items')
  async handleGetItems(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { page?: number; limit?: number },
  ) {
    try {
      const page = data?.page || 1;
      const limit = data?.limit || 50;
      const result = await this.itemsService.findByPage(page, limit);
      client.emit('items-response', result);
    } catch (error) {
      client.emit('items-error', {
        error: 'Failed to fetch items',
        message: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  }
}
