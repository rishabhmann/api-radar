import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { Queue } from 'bullmq';
import { InjectQueue } from '@nestjs/bullmq';
// import { Cron, CronExpression } from '@nestjs/schedule';

@Injectable()
export class ApiHealthCheckProducer {
  private readonly logger = new Logger(ApiHealthCheckProducer.name);

  constructor(
    private prisma: PrismaService,

    @InjectQueue('api-health-check')
    private apiHealthCheckQueue: Queue,
  ) {}

  //   @Cron(CronExpression.EVERY_6_HOURS)
  async scheduleApiHealthChecks() {
    const bookmarkedApis = await this.prisma.api.findMany({
      where: {
        bookmarks: { some: {} }, // 👈 "at least one bookmark exists for this API"
      },
      select: { id: true, link: true },
    });

    if (bookmarkedApis.length === 0) {
      this.logger.log('No bookmarked APIs to check — skipping this cycle');
      return;
    }

    this.logger.log(`Enqueuing ${bookmarkedApis.length} health-check jobs`);

    await this.apiHealthCheckQueue.addBulk(
      bookmarkedApis.map((api) => ({
        name: 'check-api',
        data: { apiId: api.id, url: api.link },
      })),
    );
  }
}
