import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, LessThan } from 'typeorm';
import { Item } from '../item.entity';

@Injectable()
export class ItemsService {
  constructor(
    @InjectRepository(Item)
    private itemsRepository: Repository<Item>,
  ) {}

  // 1. Page number + limit (offset/limit)
  async findByPage(page: number = 1, limit: number = 50) {
    const skip = (page - 1) * limit;
    const [items, total] = await this.itemsRepository.findAndCount({
      order: { id: 'ASC' },
      skip,
      take: limit,
    });

    return {
      items,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
        hasNext: page < Math.ceil(total / limit),
        hasPrev: page > 1,
      },
    };
  }

  // 2. Offset + limit (explicit)
  async findByOffset(offset: number = 0, limit: number = 50) {
    const [items, total] = await this.itemsRepository.findAndCount({
      order: { id: 'ASC' },
      skip: offset,
      take: limit,
    });

    return {
      items,
      pagination: {
        offset,
        limit,
        total,
        hasNext: offset + limit < total,
        hasPrev: offset > 0,
      },
    };
  }

  // 3. Keyset/seek (created_at < x)
  async findByKeyset(before: Date, limit: number = 50) {
    const items = await this.itemsRepository.find({
      where: {
        createdAt: LessThan(before),
      },
      order: { createdAt: 'DESC' },
      take: limit,
    });

    return {
      items,
      pagination: {
        limit,
        count: items.length,
        hasMore: items.length === limit,
        nextCursor:
          items.length > 0
            ? items[items.length - 1].createdAt.toISOString()
            : null,
      },
    };
  }

  // 4. Opaque cursor (server-issued token)
  async findByCursor(cursor: string, limit: number = 50) {
    let decodedCursor: { id: number; createdAt: string } | null = null;

    try {
      const decoded = Buffer.from(cursor, 'base64').toString('utf-8');
      decodedCursor = JSON.parse(decoded) as { id: number; createdAt: string };
    } catch {
      // Invalid cursor, start from beginning
    }

    const queryBuilder = this.itemsRepository.createQueryBuilder('item');

    if (decodedCursor) {
      queryBuilder.where(
        '(item.createdAt < :createdAt OR (item.createdAt = :createdAt AND item.id < :id))',
        {
          createdAt: decodedCursor.createdAt,
          id: decodedCursor.id,
        },
      );
    }

    const items = await queryBuilder
      .orderBy('item.createdAt', 'DESC')
      .addOrderBy('item.id', 'DESC')
      .take(limit + 1)
      .getMany();

    const hasMore = items.length > limit;
    const resultItems = hasMore ? items.slice(0, limit) : items;

    let nextCursor: string | null = null;
    if (hasMore && resultItems.length > 0) {
      const lastItem = resultItems[resultItems.length - 1];
      const cursorData = {
        id: lastItem.id,
        createdAt: lastItem.createdAt.toISOString(),
      };
      nextCursor = Buffer.from(JSON.stringify(cursorData)).toString('base64');
    }

    return {
      items: resultItems,
      pagination: {
        limit,
        count: resultItems.length,
        hasMore,
        cursor: nextCursor,
      },
    };
  }

  // 5. Time-window pagination
  async findByTimeWindow(
    start: Date,
    end: Date,
    pageToken: string | undefined,
    limit: number = 50,
  ) {
    let offset = 0;
    if (pageToken) {
      try {
        const decoded = Buffer.from(pageToken, 'base64').toString('utf-8');
        const tokenData = JSON.parse(decoded) as {
          offset?: number;
          start?: string;
          end?: string;
        };
        offset = tokenData.offset || 0;
      } catch {
        // Invalid token, start from beginning
      }
    }

    const queryBuilder = this.itemsRepository
      .createQueryBuilder('item')
      .where('item.createdAt >= :start', { start })
      .andWhere('item.createdAt <= :end', { end })
      .orderBy('item.createdAt', 'ASC')
      .addOrderBy('item.id', 'ASC');

    const total = await queryBuilder.getCount();

    const items = await queryBuilder
      .skip(offset)
      .take(limit + 1)
      .getMany();

    const hasMore = items.length > limit;
    const resultItems = hasMore ? items.slice(0, limit) : items;

    let nextPageToken: string | null = null;
    if (hasMore) {
      const nextOffset = offset + limit;
      const tokenData = { offset: nextOffset, start, end };
      nextPageToken = Buffer.from(JSON.stringify(tokenData)).toString('base64');
    }

    return {
      items: resultItems,
      pagination: {
        limit,
        total,
        count: resultItems.length,
        hasMore,
        pageToken: nextPageToken,
      },
    };
  }

  // 6. Bookmark/ID-based (after/before id)
  async findByBookmark(
    after: number | undefined,
    before: number | undefined,
    limit: number = 50,
  ) {
    const queryBuilder = this.itemsRepository.createQueryBuilder('item');

    if (after) {
      queryBuilder.where('item.id > :after', { after });
    } else if (before) {
      queryBuilder.where('item.id < :before', { before });
    }

    const items = await queryBuilder
      .orderBy('item.id', 'ASC')
      .take(limit + 1)
      .getMany();

    const hasMore = items.length > limit;
    const resultItems = hasMore ? items.slice(0, limit) : items;

    const firstId = resultItems.length > 0 ? resultItems[0].id : null;
    const lastId =
      resultItems.length > 0 ? resultItems[resultItems.length - 1].id : null;

    return {
      items: resultItems,
      pagination: {
        limit,
        count: resultItems.length,
        hasMore,
        firstId,
        lastId,
        nextAfter: hasMore ? lastId : null,
        prevBefore: firstId,
      },
    };
  }
}
