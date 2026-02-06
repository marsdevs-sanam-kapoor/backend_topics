import { Controller, Get, Query, Res } from '@nestjs/common';
import type { Response } from 'express';
import { ItemsService } from '../../items/items.service';

/**
 * HTTP Stream Controller
 *
 * Use Cases:
 * - Large file downloads
 * - Data export (CSV, JSON)
 * - Log streaming
 * - Progressive data loading
 * - Real-time data feeds without SSE/WebSocket support
 *
 * Advantages:
 * - Works with any HTTP client
 * - No special protocols required
 * - Multiple format support (JSON, CSV, Text, NDJSON)
 */
@Controller('stream')
export class HttpStreamController {
  constructor(private readonly itemsService: ItemsService) {}

  /**
   * HTTP Stream - Chunked transfer encoding
   * GET /stream/items?limit=10&format=json
   *
   * Use Case: Progressive JSON array streaming
   * Formats: json (array), ndjson (newline-delimited), text (plain)
   * Best for: Large dataset downloads, data export
   */
  @Get('items')
  async streamItems(
    @Res() res: Response,
    @Query('limit') limit?: string,
    @Query('format') format?: string,
  ) {
    const limitValue = limit ? parseInt(limit, 10) : 10;
    const outputFormat = format || 'json';

    // Set headers for streaming
    res.setHeader('Content-Type', 'application/json');
    res.setHeader('Transfer-Encoding', 'chunked');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');

    // Send initial chunk
    res.write('[');

    try {
      const result = await this.itemsService.findByPage(1, limitValue);
      const items = result.items;

      // Stream each item as a separate chunk
      for (let i = 0; i < items.length; i++) {
        const item = items[i];
        const isLast = i === items.length - 1;

        if (outputFormat === 'json') {
          res.write(JSON.stringify(item) + (isLast ? '' : ','));
        } else if (outputFormat === 'ndjson') {
          // Newline-delimited JSON
          res.write(JSON.stringify(item) + '\n');
        } else {
          // Plain text
          res.write(`Item ${item.id}: ${item.title}\n`);
        }

        // Small delay to demonstrate streaming
        await new Promise((resolve) => setTimeout(resolve, 100));
      }

      // Close JSON array
      if (outputFormat === 'json') {
        res.write(']');
      }
    } catch (error) {
      res.write(
        JSON.stringify({
          error: 'Failed to stream items',
          message: error instanceof Error ? error.message : 'Unknown error',
        }),
      );
    }

    res.end();
  }

  /**
   * HTTP Stream - Continuous streaming with intervals (NDJSON format)
   * GET /stream/items-continuous?interval=2000&limit=10
   *
   * Use Case: Continuous data feed in NDJSON format
   * Best for: Real-time logs, continuous monitoring, data pipelines
   */
  @Get('items-continuous')
  async streamItemsContinuous(
    @Res() res: Response,
    @Query('interval') intervalMs?: string,
    @Query('limit') limit?: string,
  ) {
    const intervalValue = intervalMs ? parseInt(intervalMs, 10) : 2000;
    const limitValue = limit ? parseInt(limit, 10) : 10;

    res.setHeader('Content-Type', 'application/x-ndjson'); // Newline-delimited JSON
    res.setHeader('Transfer-Encoding', 'chunked');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');

    const streamInterval = setInterval(async () => {
      try {
        const result = await this.itemsService.findByPage(1, limitValue);
        const chunk = {
          timestamp: new Date().toISOString(),
          items: result.items,
          pagination: result.pagination,
        };
        res.write(JSON.stringify(chunk) + '\n');
      } catch (error) {
        const errorChunk = {
          error: true,
          message: error instanceof Error ? error.message : 'Unknown error',
        };
        res.write(JSON.stringify(errorChunk) + '\n');
      }
    }, intervalValue);

    // Cleanup on client disconnect
    res.on('close', () => {
      clearInterval(streamInterval);
      res.end();
    });

    // Send initial message
    res.write(
      JSON.stringify({
        type: 'start',
        message: 'Stream started',
        interval: intervalValue,
      }) + '\n',
    );
  }

  /**
   * HTTP Stream - CSV format
   * GET /stream/items-csv?limit=10
   *
   * Use Case: CSV data export, spreadsheet downloads
   * Best for: Data export, reporting, Excel-compatible downloads
   */
  @Get('items-csv')
  async streamItemsCSV(@Res() res: Response, @Query('limit') limit?: string) {
    const limitValue = limit ? parseInt(limit, 10) : 10;

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename="items.csv"');
    res.setHeader('Transfer-Encoding', 'chunked');
    res.setHeader('Cache-Control', 'no-cache');

    // Write CSV header
    res.write('id,title,createdAt,updatedAt\n');

    try {
      const result = await this.itemsService.findByPage(1, limitValue);

      for (const item of result.items) {
        const row =
          [
            item.id,
            `"${item.title.replace(/"/g, '""')}"`, // Escape quotes in CSV
            item.createdAt.toISOString(),
            item.updatedAt.toISOString(),
          ].join(',') + '\n';

        res.write(row);
        // Small delay to demonstrate streaming
        await new Promise((resolve) => setTimeout(resolve, 50));
      }
    } catch (error) {
      res.write(
        `Error: ${error instanceof Error ? error.message : 'Unknown error'}\n`,
      );
    }

    res.end();
  }

  /**
   * HTTP Stream - Text format with custom delimiter
   * GET /stream/items-text?limit=10&delimiter=|
   *
   * Use Case: Custom text format, log streaming, simple data feeds
   * Best for: Log files, simple text exports, custom formats
   */
  @Get('items-text')
  async streamItemsText(
    @Res() res: Response,
    @Query('limit') limit?: string,
    @Query('delimiter') delimiter?: string,
  ) {
    const limitValue = limit ? parseInt(limit, 10) : 10;
    const sep = delimiter || '\n';

    res.setHeader('Content-Type', 'text/plain');
    res.setHeader('Transfer-Encoding', 'chunked');
    res.setHeader('Cache-Control', 'no-cache');

    try {
      const result = await this.itemsService.findByPage(1, limitValue);

      for (const item of result.items) {
        res.write(
          `ID: ${item.id} | Title: ${item.title} | Created: ${item.createdAt.toISOString()}${sep}`,
        );
        await new Promise((resolve) => setTimeout(resolve, 50));
      }
    } catch (error) {
      res.write(
        `Error: ${error instanceof Error ? error.message : 'Unknown error'}${sep}`,
      );
    }

    res.end();
  }
}
