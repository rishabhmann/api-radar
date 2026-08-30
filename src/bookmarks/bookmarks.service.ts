import {
  ConflictException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { Prisma } from '../../generated/prisma/client';
import { CACHE_MANAGER, type Cache } from '@nestjs/cache-manager';

@Injectable()
export class BookmarksService {
  constructor(
    private prisma: PrismaService,

    @Inject(CACHE_MANAGER)
    private cacheManager: Cache,
  ) {}

  async create(userId: string, apiId: string) {
    try {
      const result = await this.prisma.bookmark.create({
        data: { userId, apiId },
        include: { api: true },
      });

      await this.cacheManager.del(`bookmarks:${userId}`);
      return result;
    } catch (e) {
      // P2002 code is for conflict error
      if (
        e instanceof Prisma.PrismaClientKnownRequestError &&
        e.code === 'P2002'
      ) {
        throw new ConflictException('You already bookmarked this API');
      }
      throw e; // anything else, let it propagate normally
    }
  }

  async findAllByUserId(userId: string) {
    const cacheKey = `bookmarks:${userId}`;
    const cacheValue = await this.cacheManager.get(cacheKey);
    if (cacheValue) return cacheValue;

    const result = await this.prisma.bookmark.findMany({
      where: { userId },
      include: { api: true },
      orderBy: { createdAt: 'desc' },
    });
    if (!result)
      throw new NotFoundException(`Bookmark with user_id ${userId} not found`);

    await this.cacheManager.set(cacheKey, result);

    return result;
  }

  async remove(userId: string, apiId: string) {
    try {
      const result = await this.prisma.bookmark.delete({
        where: {
          userId_apiId: { userId, apiId }, // 👈 composite key lookup
        },
      });

      await this.cacheManager.del(`bookmarks:${userId}`);
      return result;
    } catch (e) {
      // P2025 code is for not found error
      if (
        e instanceof Prisma.PrismaClientKnownRequestError &&
        e.code === 'P2025'
      ) {
        throw new NotFoundException('Bookmark not found');
      }
      throw e;
    }
  }
}
