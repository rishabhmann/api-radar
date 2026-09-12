import { Controller, Param, Post } from '@nestjs/common';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { ApiDownEvent } from '../monitoring/events/api-down.event';
import { ApiExcludeController, ApiExcludeEndpoint } from '@nestjs/swagger';

// TEMPORARY — remove after testing
@ApiExcludeController() // hide controller in Swagger UI
@Controller('test')
export class TestController {
  constructor(private eventEmitter: EventEmitter2) {}

  @ApiExcludeEndpoint() // hide API Endpoint in Swagger UI
  @Post('trigger-down/:apiId')
  trigger(@Param('apiId') apiId: string) {
    this.eventEmitter.emit(
      'api.down',
      new ApiDownEvent(apiId, 'Test API Name'),
    );
    return { triggered: true };
  }
}
