/* eslint-disable prettier/prettier */
import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateApiDto } from './dto/create-api.dto';
import { UpdateApiDto } from './dto/update-api.dto';
import { QueryApiDto } from './dto/query-api.dto';
import { Prisma } from '../../generated/prisma/client';
import { CACHE_MANAGER, type Cache } from '@nestjs/cache-manager';

@Injectable()
export class ApisService {
  constructor(
    private prisma: PrismaService,
    
    @Inject(CACHE_MANAGER) 
    private cacheManager: Cache
  ) {}

  create(createApiDto: CreateApiDto) {
    return this.prisma.api.create({ data: createApiDto });
  }

  async findAll(query: QueryApiDto) {
    const cacheKey = `apis:${JSON.stringify(query)}`;

    const cacheValue = await this.cacheManager.get(cacheKey);
    if (cacheValue) return cacheValue;

    const { category, search, authType, page, limit } = query;

    const where: Prisma.ApiWhereInput = {
      ...(category && { category }),
      ...(authType && { authType }),
      ...(search && {
        OR: [
          { name: { contains: search, mode: 'insensitive' } },
          { description: { contains: search, mode: 'insensitive' } },
        ],
      }),
    };

    const [data, total] = await Promise.all([
      this.prisma.api.findMany({
        where,
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { name: 'asc' },
      }),
      this.prisma.api.count({ where }),
    ]);

    const result = { data, total, page, limit, totalPages: Math.ceil(total / limit) };

    await this.cacheManager.set(cacheKey, result);

    return result;
  }

  async findOne(id: string) {
    const api = await this.prisma.api.findUnique({ where: { id } });
    if (!api) throw new NotFoundException(`API with id ${id} not found`);
    return api;
  }

  async update(id: string, updateApiDto: UpdateApiDto) {
    await this.findOne(id); // reuses the not-found check above
    return this.prisma.api.update({ where: { id }, data: updateApiDto });
  }

  async remove(id: string) {
    await this.findOne(id);
    return this.prisma.api.delete({ where: { id } });
  }
}