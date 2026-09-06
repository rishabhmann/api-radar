/* eslint-disable @typescript-eslint/no-unsafe-member-access */
import { Processor, WorkerHost } from '@nestjs/bullmq';
import { PrismaService } from '../prisma/prisma.service';
import { Job } from 'bullmq';
import { Logger } from '@nestjs/common';

interface ApiHealthCheckJobData {
  apiId: string;
  url: string;
}

@Processor('api-health-check', { concurrency: 10 })
export class ApiHealthCheckProcessor extends WorkerHost {
  private readonly logger = new Logger(ApiHealthCheckProcessor.name);

  constructor(private prisma: PrismaService) {
    super();
  }

  async process(job: Job<ApiHealthCheckJobData>): Promise<any> {
    const { apiId, url } = job.data;

    const startTime = Date.now();

    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 5000); //5s timeout

      const response = await fetch(url, {
        method: 'GET',
        signal: controller.signal,
      });
      clearTimeout(timeout);

      await this.prisma.uptimeCheck.create({
        data: {
          apiId,
          isUp: response.ok,
          statusCode: response.status,
          responseTimeMs: Date.now() - startTime,
        },
      });
    } catch (error) {
      // The target API being unreachable is NOT a bug in our job — it's a valid result.
      await this.prisma.uptimeCheck.create({
        data: {
          apiId,
          isUp: false,
          statusCode: null,
          responseTimeMs: Date.now() - startTime,
        },
      });
      this.logger.debug(`Health check failed for ${url}: ${error.message}`);
    }
  }
}
