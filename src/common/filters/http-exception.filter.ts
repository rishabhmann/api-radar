/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { Request, Response } from 'express';
import { Prisma } from '../../../generated/prisma/client';

@Catch() // no argument = catches EVERYTHING, not just HttpExceptions
export class AllExceptionsFilter implements ExceptionFilter {
  private readonly logger = new Logger(AllExceptionsFilter.name);

  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();

    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();

    let status = HttpStatus.INTERNAL_SERVER_ERROR;
    let message: string | string[] = 'Internal server error';

    if (exception instanceof HttpException) {
      // Things like NotFoundException, UnauthorizedException, ConflictException
      // that we've been throwing all along — respect whatever they already say
      status = exception.getStatus();
      const res = exception.getResponse();

      message = typeof res === 'string' ? res : (res as any).message;
    } else if (exception instanceof Prisma.PrismaClientKnownRequestError) {
      // A Prisma error that slipped through uncaught somewhere
      status = HttpStatus.BAD_REQUEST;
      message = 'Database request error';
      this.logger.error(
        `Uncaught Prisma error [${exception.code}]: ${exception.message}`,
      );
    } else if (exception instanceof Error) {
      // Truly unexpected — a real bug
      this.logger.error(exception.message, exception.stack);
    }

    response.status(status).json({
      statusCode: status,
      message,
      path: request.url,
      timestamp: new Date().toISOString(),
    });
  }
}
