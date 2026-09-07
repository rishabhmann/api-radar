import { Controller, Param, Post } from '@nestjs/common';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { ApiDownEvent } from '../monitoring/events/api-down.event';

// TEMPORARY — remove after testing
@Controller('test')
export class TestController {
  constructor(private eventEmitter: EventEmitter2) {}

  @Post('trigger-down/:apiId')
  trigger(@Param('apiId') apiId: string) {
    this.eventEmitter.emit(
      'api.down',
      new ApiDownEvent(apiId, 'Test API Name'),
    );
    return { triggered: true };
  }
}
