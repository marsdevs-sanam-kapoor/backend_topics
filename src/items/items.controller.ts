import {
  Controller,
  Get,
  Query,
  UsePipes,
  ValidationPipe,
} from '@nestjs/common';
import { ItemsService } from './items.service';
import type { ItemsQueryDto } from './dto/query.dto';

@Controller('items')
export class ItemsController {
  constructor(private readonly itemsService: ItemsService) {}

  // Main endpoint that handles multiple pagination strategies based on query params
  @Get()
  @UsePipes(new ValidationPipe({ transform: true, whitelist: true }))
  findAll(@Query() query: ItemsQueryDto) {
    const limit = query.limit ? parseInt(query.limit, 10) : 50;

    // 4. Opaque cursor (server-issued token) - check first as it's most specific
    if (query.cursor !== undefined) {
      return this.itemsService.findByCursor(query.cursor || '', limit);
    }

    // 3. Keyset/seek (created_at < x) - check if before is a date string
    if (query.before !== undefined && isNaN(parseInt(query.before, 10))) {
      const before = new Date(query.before);
      if (!isNaN(before.getTime())) {
        return this.itemsService.findByKeyset(before, limit);
      }
    }

    // 6. Bookmark/ID-based (after/before id) - check if before/after are numbers
    if (
      query.after !== undefined ||
      (query.before !== undefined && !isNaN(parseInt(query.before, 10)))
    ) {
      return this.itemsService.findByBookmark(
        query.after ? parseInt(query.after, 10) : undefined,
        query.before && !isNaN(parseInt(query.before, 10))
          ? parseInt(query.before, 10)
          : undefined,
        limit,
      );
    }

    // 1. Page number + limit (offset/limit)
    if (query.page !== undefined) {
      return this.itemsService.findByPage(parseInt(query.page, 10) || 1, limit);
    }

    // 2. Offset + limit (explicit)
    if (query.offset !== undefined) {
      return this.itemsService.findByOffset(
        parseInt(query.offset, 10) || 0,
        limit,
      );
    }

    // Default: Page-based pagination
    return this.itemsService.findByPage(1, limit);
  }
}

@Controller('logs')
export class LogsController {
  constructor(private readonly itemsService: ItemsService) {}

  // 5. Time-window pagination (for time-series/logs)
  @Get()
  @UsePipes(new ValidationPipe({ transform: true, whitelist: true }))
  findByTimeWindow(@Query() query: ItemsQueryDto) {
    const start = query.start
      ? new Date(query.start)
      : new Date(Date.now() - 24 * 60 * 60 * 1000); // Default: last 24 hours
    const end = query.end ? new Date(query.end) : new Date();
    const limit = query.limit ? parseInt(query.limit, 10) : 50;
    return this.itemsService.findByTimeWindow(
      start,
      end,
      query.page_token,
      limit,
    );
  }
}
