import { Catch, ExceptionFilter, ArgumentsHost,
  HttpException } from '@nestjs/common';
import { Request, Response } from 'express';
@Catch(HttpException)
export class HttpExceptionFilter implements ExceptionFilter {
  catch(exception: HttpException, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const res = ctx.getResponse&lt;Response&gt;();
    const req = ctx.getRequest&lt;Request&gt;();
    res.status(exception.getStatus()).json({
      success: false, statusCode: exception.getStatus(),
      timestamp: new Date().toISOString(), path: req.path,
      error: exception.getResponse(),
    });
  }
}