import { ArgumentsHost, Catch, ExceptionFilter, HttpException, HttpStatus, Logger } from '@nestjs/common';
import type { Response } from 'express';

/** Consistent error shape: { statusCode, message, error, timestamp }. Never leaks internals. */
@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  private readonly logger = new Logger('Exceptions');

  catch(exception: unknown, host: ArgumentsHost) {
    const res = host.switchToHttp().getResponse<Response>();
    let status = HttpStatus.INTERNAL_SERVER_ERROR;
    let message: string | string[] = 'Something went wrong on our side. Please try again.';
    let error = 'Internal Server Error';

    if (exception instanceof HttpException) {
      status = exception.getStatus();
      const body = exception.getResponse();
      if (typeof body === 'string') message = body;
      else {
        const b = body as { message?: string | string[]; error?: string };
        message = b.message ?? exception.message;
        error = b.error ?? exception.name;
      }
    } else {
      const code = (exception as { code?: string })?.code;
      if (code === 'P2002') { status = HttpStatus.CONFLICT; message = 'A record with those details already exists.'; error = 'Conflict'; }
      else if (code === 'P2025') { status = HttpStatus.NOT_FOUND; message = 'Record not found.'; error = 'Not Found'; }
      else if (code === 'P2003') { status = HttpStatus.CONFLICT; message = 'This record is linked to other data.'; error = 'Conflict'; }
      else this.logger.error(exception instanceof Error ? exception.stack : String(exception));
    }
    res.status(status).json({ statusCode: status, message, error, timestamp: new Date().toISOString() });
  }
}
