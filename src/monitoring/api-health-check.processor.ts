/* eslint-disable @typescript-eslint/no-unsafe-member-access */
import { Processor, WorkerHost } from '@nestjs/bullmq';
import { PrismaService } from '../prisma/prisma.service';
import { Job } from 'bullmq';
import { Logger } from '@nestjs/common';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { ApiDownEvent } from './events/api-down.event';

interface ApiHealthCheckJobData {
  apiId: string;
  url: string;
}

@Processor('api-health-check', { concurrency: 10 })
export class ApiHealthCheckProcessor extends WorkerHost {
  private readonly logger = new Logger(ApiHealthCheckProcessor.name);

  constructor(
    private prisma: PrismaService,
    private eventEmitter: EventEmitter2,
  ) {
    super();
  }

  async process(job: Job<ApiHealthCheckJobData>): Promise<any> {
    const { apiId, url } = job.data;

    const startTime = Date.now();
    let isUp: boolean;
    let statusCode: number | null = null;

    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 5000); //5s timeout

      const response = await fetch(url, {
        method: 'GET',
        signal: controller.signal,
      });
      clearTimeout(timeout);

      isUp = response.ok;
      statusCode = response.status;
    } catch (error: any) {
      // The target API being unreachable is NOT a bug in our job — it's a valid result.
      isUp = false;
      this.logger.debug(`Health check failed for ${url}: ${error.message}`);
    }

    // 1. Look up the PREVIOUS check for this API, before writing the new one
    const previousCheck = await this.prisma.uptimeCheck.findFirst({
      where: { apiId },
      orderBy: { checkedAt: 'desc' },
    });

    // 2. Write the new result
    await this.prisma.uptimeCheck.create({
      data: { apiId, isUp, statusCode, responseTimeMs: Date.now() - startTime },
    });

    // 3. Did it just flip from up → down?
    const justWentDown = previousCheck?.isUp === true && isUp === false;

    if (justWentDown) {
      const api = await this.prisma.api.findUnique({ where: { id: apiId } });
      if (!api) return;
      this.eventEmitter.emit('api.down', new ApiDownEvent(apiId, api?.name));
      this.logger.log(`Emitted api.down event for ${api.name}`);
    }
  }
}
