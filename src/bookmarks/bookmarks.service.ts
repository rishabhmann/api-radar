import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { Prisma } from '../../generated/prisma/client';

@Injectable()
export class BookmarksService {
  constructor(private prisma: PrismaService) {}

  async create(userId: string, apiId: string) {
    try {
      return await this.prisma.bookmark.create({
        data: { userId, apiId },
        include: { api: true },
      });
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
    const api = await this.prisma.bookmark.findMany({
      where: { userId },
      include: { api: true },
      orderBy: { createdAt: 'desc' },
    });
    if (!api)
      throw new NotFoundException(`Bookmark with user_id ${userId} not found`);
    return api;
  }

  async remove(userId: string, apiId: string) {
    try {
      return await this.prisma.bookmark.delete({
        where: {
          userId_apiId: { userId, apiId }, // 👈 composite key lookup
        },
      });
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
