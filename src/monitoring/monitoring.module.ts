import { BullModule } from '@nestjs/bullmq';
import { Module } from '@nestjs/common';
import { ApiHealthCheckProcessor } from './api-health-check.processor';
import { ApiHealthCheckProducer } from './api-health-check.producer';

@Module({
  imports: [
    BullModule.registerQueue({
      name: 'api-health-check',
      defaultJobOptions: {
        removeOnComplete: { age: 3600 }, // auto-delete completed jobs after 1 hour
        removeOnFail: { age: 86400 }, // keep failed jobs a bit longer, for debugging
      },
    }),
  ],
  providers: [ApiHealthCheckProcessor, ApiHealthCheckProducer],
})
export class MonitoringModule {}
