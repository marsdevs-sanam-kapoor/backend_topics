import {
  Controller,
  Get,
  Post,
  Delete,
  Body,
  Param,
  Query,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { RedisService } from './redis.service';
import { ItemsService } from '../items/items.service';
import { Public } from '../jwt/public.decorator';

@Controller('redis-example')
export class RedisExampleController {
  constructor(
    private readonly redisService: RedisService,
    private readonly itemsService: ItemsService,
  ) {}

  /**
   * Example 1: Caching Database Queries
   * GET /redis-example/cached-items?page=1&limit=10
   *
   * Demonstrates caching expensive database queries
   */
  @Public()
  @Get('cached-items')
  async getCachedItems(
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ) {
    const pageNum = parseInt(page || '1', 10);
    const limitNum = parseInt(limit || '10', 10);
    const cacheKey = `items:page:${pageNum}:limit:${limitNum}`;

    // Try to get from cache first
    const cached = await this.redisService.get<{
      items: any[];
      pagination: any;
      cached: boolean;
    }>(cacheKey);

    if (cached) {
      return {
        ...cached,
        cached: true,
        message: 'Data retrieved from cache',
      };
    }

    // If not in cache, fetch from database
    const result = await this.itemsService.findByPage(pageNum, limitNum);

    // Cache the result for 5 minutes (300 seconds)
    await this.redisService.set(cacheKey, { ...result, cached: false }, 300);

    return {
      ...result,
      cached: false,
      message: 'Data fetched from database and cached',
    };
  }

  /**
   * Example 2: Rate Limiting
   * GET /redis-example/rate-limited?userId=user123
   *
   * Demonstrates rate limiting per user
   */
  @Public()
  @Get('rate-limited')
  async rateLimitedEndpoint(@Query('userId') userId: string) {
    if (!userId) {
      throw new HttpException('userId is required', HttpStatus.BAD_REQUEST);
    }

    const rateLimitKey = `rate-limit:${userId}`;
    const maxRequests = 10; // Maximum 10 requests
    const windowSeconds = 60; // Per 60 seconds

    // Get current request count
    const currentCount =
      (await this.redisService.get<number>(rateLimitKey)) || 0;

    if (currentCount >= maxRequests) {
      throw new HttpException(
        {
          message: 'Rate limit exceeded',
          limit: maxRequests,
          window: windowSeconds,
          retryAfter: windowSeconds,
        },
        HttpStatus.TOO_MANY_REQUESTS,
      );
    }

    // Increment counter
    await this.redisService.set(rateLimitKey, currentCount + 1, windowSeconds);

    return {
      message: 'Request successful',
      remaining: maxRequests - (currentCount + 1),
      limit: maxRequests,
      window: windowSeconds,
    };
  }

  /**
   * Example 3: Session/State Management
   * POST /redis-example/session
   * Body: { userId: string, data: any }
   *
   * Demonstrates storing user session data
   */
  @Public()
  @Post('session')
  async createSession(@Body() body: { userId: string; data: any }) {
    const { userId, data } = body;
    if (!userId) {
      throw new HttpException('userId is required', HttpStatus.BAD_REQUEST);
    }

    const sessionKey = `session:${userId}`;
    const sessionData = {
      userId,
      data,
      createdAt: new Date().toISOString(),
    };

    // Store session for 1 hour (3600 seconds)
    await this.redisService.set(sessionKey, sessionData, 3600);

    return {
      message: 'Session created',
      sessionKey,
      expiresIn: 3600,
    };
  }

  /**
   * GET /redis-example/session/:userId
   *
   * Get session data
   */
  @Public()
  @Get('session/:userId')
  async getSession(@Param('userId') userId: string) {
    const sessionKey = `session:${userId}`;
    const session = await this.redisService.get(sessionKey);

    if (!session) {
      throw new HttpException('Session not found', HttpStatus.NOT_FOUND);
    }

    return {
      message: 'Session retrieved',
      session,
    };
  }

  /**
   * DELETE /redis-example/session/:userId
   *
   * Delete session
   */
  @Public()
  @Delete('session/:userId')
  async deleteSession(@Param('userId') userId: string) {
    const sessionKey = `session:${userId}`;
    await this.redisService.del(sessionKey);

    return {
      message: 'Session deleted',
      sessionKey,
    };
  }

  /**
   * Example 4: Simple Key-Value Operations
   * POST /redis-example/cache
   * Body: { key: string, value: any, ttl?: number }
   */
  @Public()
  @Post('cache')
  async setCache(@Body() body: { key: string; value: any; ttl?: number }) {
    const { key, value, ttl } = body;
    if (!key) {
      throw new HttpException('key is required', HttpStatus.BAD_REQUEST);
    }

    await this.redisService.set(key, value, ttl);

    return {
      message: 'Value cached',
      key,
      ttl: ttl || 'default',
    };
  }

  /**
   * GET /redis-example/cache/:key
   *
   * Get cached value
   */
  @Public()
  @Get('cache/:key')
  async getCache(@Param('key') key: string) {
    const value = await this.redisService.get(key);

    if (value === undefined) {
      throw new HttpException('Key not found', HttpStatus.NOT_FOUND);
    }

    return {
      key,
      value,
    };
  }

  /**
   * DELETE /redis-example/cache/:key
   *
   * Delete cached value
   */
  @Public()
  @Delete('cache/:key')
  async deleteCache(@Param('key') key: string) {
    await this.redisService.del(key);

    return {
      message: 'Cache deleted',
      key,
    };
  }

  /**
   * DELETE /redis-example/cache
   *
   * Reset all cache
   */
  @Public()
  @Delete('cache')
  async resetCache() {
    await this.redisService.reset();

    return {
      message: 'All cache reset',
    };
  }
}
