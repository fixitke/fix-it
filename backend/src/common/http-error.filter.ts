import { ArgumentsHost, Catch, ExceptionFilter, HttpException } from '@nestjs/common';
import { Response } from 'express';

@Catch(HttpException)
export class HttpErrorFilter implements ExceptionFilter {
  catch(exception: HttpException, host: ArgumentsHost) {
    const res = host.switchToHttp().getResponse<Response>();
    const statusCode = exception.getStatus();
    const body: any = exception.getResponse();
    const message = Array.isArray(body?.message)
      ? body.message[0]
      : body?.message ?? exception.message;

    res.status(statusCode).json({ message, statusCode });
  }
}