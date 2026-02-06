import { Controller, Get, Query, Res, Sse } from '@nestjs/common';
import type { Response } from 'express';
import { Observable, interval } from 'rxjs';
import { switchMap, map } from 'rxjs/operators';
import { from } from 'rxjs';
import { ItemsService } from '../../items/items.service';

/**
 * Server-Sent Events (SSE) Controller
 *
 * Use Cases:
 * - Real-time notifications
 * - Live feeds (news, social media)
 * - Progress updates for long-running tasks
 * - One-way server-to-client communication
 * - Stock tickers, live scores
 *
 * Advantages:
 * - Automatic reconnection
 * - Works through firewalls/proxies
 * - Built-in browser support (EventSource API)
 * - HTTP-based (easier debugging)
 */
@Controller('sse')
export class SSEController {
  constructor(private readonly itemsService: ItemsService) {}

  /**
   * Server-Sent Events - Continuous stream of items using RxJS
   * GET /sse/items?interval=2000&limit=10
   *
   * Use Case: Continuous data streaming with configurable intervals
   * Best for: Live dashboards, real-time feeds
   */
  @Sse('items')
  streamItems(
    @Query('interval') intervalMs?: string,
    @Query('limit') limit?: string,
  ): Observable<MessageEvent> {
    const intervalValue = intervalMs ? parseInt(intervalMs, 10) : 2000;
    const limitValue = limit ? parseInt(limit, 10) : 10;

    return interval(intervalValue).pipe(
      switchMap(() =>
        from(this.itemsService.findByPage(1, limitValue)).pipe(
          map(
            (result) =>
              ({
                data: JSON.stringify({
                  timestamp: new Date().toISOString(),
                  items: result.items,
                  pagination: result.pagination,
                }),
              }) as MessageEvent,
          ),
        ),
      ),
    );
  }

  /**
   * Server-Sent Events - Manual stream control with heartbeat
   * GET /sse/items-manual?limit=10
   *
   * Use Case: Manual control over stream, heartbeat for connection monitoring
   * Best for: Production applications requiring connection health checks
   */
  @Get('items-manual')
  streamItemsManual(@Res() res: Response, @Query('limit') limit?: string) {
    const limitValue = limit ? parseInt(limit, 10) : 10;

    // Set SSE headers
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    res.setHeader('X-Accel-Buffering', 'no'); // Disable nginx buffering

    // Send initial connection message
    res.write(
      'data: ' +
        JSON.stringify({
          type: 'connected',
          message: 'SSE connection established',
        }) +
        '\n\n',
    );

    // Stream items periodically
    const streamInterval = setInterval(async () => {
      try {
        const result = await this.itemsService.findByPage(1, limitValue);
        const data = {
          timestamp: new Date().toISOString(),
          items: result.items,
          pagination: result.pagination,
        };
        res.write('data: ' + JSON.stringify(data) + '\n\n');
      } catch (error) {
        const errorData = {
          type: 'error',
          message: error instanceof Error ? error.message : 'Unknown error',
        };
        res.write('data: ' + JSON.stringify(errorData) + '\n\n');
      }
    }, 2000); // Default 2 seconds

    // Cleanup on client disconnect
    res.on('close', () => {
      clearInterval(streamInterval);
      res.end();
    });

    // Keep connection alive with heartbeat
    const heartbeatInterval = setInterval(() => {
      res.write(': heartbeat\n\n');
    }, 30000); // Every 30 seconds

    res.on('close', () => {
      clearInterval(heartbeatInterval);
    });
  }

  /**
   * Server-Sent Events - Event-based streaming (only on changes)
   * GET /sse/items-events?limit=10
   *
   * Use Case: Efficient updates only when data changes
   * Best for: Notification systems, change detection, reducing bandwidth
   */
  @Get('items-events')
  async streamItemsEvents(
    @Res() res: Response,
    @Query('limit') limit?: string,
  ) {
    const limitValue = limit ? parseInt(limit, 10) : 10;

    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    res.setHeader('X-Accel-Buffering', 'no');

    let lastCount = 0;

    // Get initial count
    const initialResult = await this.itemsService.findByPage(1, limitValue);
    lastCount = initialResult.pagination.total;

    res.write(
      'data: ' +
        JSON.stringify({
          type: 'initial',
          timestamp: new Date().toISOString(),
          items: initialResult.items,
          pagination: initialResult.pagination,
        }) +
        '\n\n',
    );

    // Check for changes periodically
    const checkInterval = setInterval(async () => {
      try {
        const result = await this.itemsService.findByPage(1, limitValue);
        const currentCount = result.pagination.total;

        if (currentCount !== lastCount) {
          lastCount = currentCount;
          res.write(
            'data: ' +
              JSON.stringify({
                type: 'update',
                timestamp: new Date().toISOString(),
                items: result.items,
                pagination: result.pagination,
                changed: true,
              }) +
              '\n\n',
          );
        } else {
          // Send heartbeat to keep connection alive
          res.write(': heartbeat\n\n');
        }
      } catch (error) {
        res.write(
          'data: ' +
            JSON.stringify({
              type: 'error',
              message: error instanceof Error ? error.message : 'Unknown error',
            }) +
            '\n\n',
        );
      }
    }, 1000); // Check every second

    res.on('close', () => {
      clearInterval(checkInterval);
      res.end();
    });
  }
}
