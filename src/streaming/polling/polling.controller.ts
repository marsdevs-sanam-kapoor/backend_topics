import { Controller, Get, Query, Res } from '@nestjs/common';
import type { Response } from 'express';
import { ItemsService } from '../../items/items.service';

@Controller('polling')
export class PollingController {
  constructor(private readonly itemsService: ItemsService) {}

  /**
   * Short Polling - Client makes frequent requests (e.g., every 1-5 seconds)
   * GET /polling/short?page=1&limit=10
   *
   * Use Cases:
   * - Simple status checks
   * - Low-frequency updates (every 5-30 seconds)
   * - Dashboard widgets that don't need real-time data
   * - Simple notification systems
   *
   * Note: Higher server load compared to long polling or SSE
   */
  @Get('short')
  async shortPoll(
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ) {
    const pageNum = page ? parseInt(page, 10) : 1;
    const limitNum = limit ? parseInt(limit, 10) : 10;

    const result = await this.itemsService.findByPage(pageNum, limitNum);

    return {
      timestamp: new Date().toISOString(),
      data: result.items,
      pagination: result.pagination,
      pollingType: 'short',
      message:
        'Use this endpoint with frequent requests (1-5 second intervals)',
    };
  }

  /**
   * Long Polling - Server holds the request until data is available or timeout
   * GET /polling/long?timeout=30000&page=1&limit=10
   *
   * Use Cases:
   * - Real-time notifications when data changes
   * - Efficient updates for chat applications
   * - Monitoring dashboard updates
   * - Stock price updates
   *
   * The server will wait up to 'timeout' milliseconds for new data.
   * If no new data arrives, it returns the current data.
   */
  @Get('long')
  async longPoll(
    @Res() res: Response,
    @Query('timeout') timeout?: string,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ) {
    const timeoutMs = timeout ? parseInt(timeout, 10) : 30000; // Default 30 seconds
    const pageNum = page ? parseInt(page, 10) : 1;
    const limitNum = limit ? parseInt(limit, 10) : 10;

    // Get initial data
    const initialResult = await this.itemsService.findByPage(pageNum, limitNum);
    const initialCount = initialResult.pagination.total;

    // Wait for changes or timeout
    const startTime = Date.now();
    let responseSent = false;

    const checkInterval = setInterval(async () => {
      if (responseSent) {
        clearInterval(checkInterval);
        return;
      }

      try {
        const currentResult = await this.itemsService.findByPage(
          pageNum,
          limitNum,
        );
        const currentCount = currentResult.pagination.total;

        if (currentCount !== initialCount) {
          responseSent = true;
          clearInterval(checkInterval);
          if (res && !res.headersSent) {
            res.json({
              timestamp: new Date().toISOString(),
              data: currentResult.items,
              pagination: currentResult.pagination,
              pollingType: 'long',
              changed: true,
              waitTime: Date.now() - startTime,
              message: 'Data changed during long poll',
            });
          }
        } else if (Date.now() - startTime >= timeoutMs) {
          responseSent = true;
          clearInterval(checkInterval);
          if (res && !res.headersSent) {
            res.json({
              timestamp: new Date().toISOString(),
              data: initialResult.items,
              pagination: initialResult.pagination,
              pollingType: 'long',
              changed: false,
              waitTime: timeoutMs,
              message: 'Long poll timeout - no changes detected',
            });
          }
        }
      } catch (error) {
        responseSent = true;
        clearInterval(checkInterval);
        if (res && !res.headersSent) {
          res.status(500).json({
            error: 'Failed to fetch data',
            message: error instanceof Error ? error.message : 'Unknown error',
          });
        }
      }
    }, 1000);

    // Cleanup on client disconnect
    res.on('close', () => {
      clearInterval(checkInterval);
    });
  }

  /**
   * Long Polling with Server-Sent Events style (using chunked transfer)
   * GET /polling/long-sse?timeout=30000&page=1&limit=10
   *
   * Use Cases:
   * - Better browser compatibility than standard long polling
   * - Progressive updates with initial data
   * - Real-time feeds with change detection
   *
   * Returns SSE-formatted stream that closes after change or timeout
   */
  @Get('long-sse')
  async longPollSSE(
    @Res() res: Response,
    @Query('timeout') timeout?: string,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ) {
    const timeoutMs = timeout ? parseInt(timeout, 10) : 30000;
    const pageNum = page ? parseInt(page, 10) : 1;
    const limitNum = limit ? parseInt(limit, 10) : 10;

    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');

    const initialResult = await this.itemsService.findByPage(pageNum, limitNum);
    const initialCount = initialResult.pagination.total;

    res.write(
      `data: ${JSON.stringify({
        timestamp: new Date().toISOString(),
        data: initialResult.items,
        pagination: initialResult.pagination,
        pollingType: 'long-sse',
        status: 'waiting',
      })}\n\n`,
    );

    const startTime = Date.now();
    const checkInterval = setInterval(async () => {
      const currentResult = await this.itemsService.findByPage(
        pageNum,
        limitNum,
      );
      const currentCount = currentResult.pagination.total;

      if (currentCount !== initialCount) {
        clearInterval(checkInterval);
        res.write(
          `data: ${JSON.stringify({
            timestamp: new Date().toISOString(),
            data: currentResult.items,
            pagination: currentResult.pagination,
            pollingType: 'long-sse',
            changed: true,
            waitTime: Date.now() - startTime,
          })}\n\n`,
        );
        res.end();
      } else if (Date.now() - startTime >= timeoutMs) {
        clearInterval(checkInterval);
        res.write(
          `data: ${JSON.stringify({
            timestamp: new Date().toISOString(),
            pollingType: 'long-sse',
            changed: false,
            waitTime: timeoutMs,
            message: 'Timeout - no changes',
          })}\n\n`,
        );
        res.end();
      }
    }, 1000);

    // Cleanup on client disconnect
    res.on('close', () => {
      clearInterval(checkInterval);
    });
  }
}
