import {
  Injectable,
  type CallHandler,
  type ExecutionContext,
  type NestInterceptor,
} from '@nestjs/common';
import type { ServerResponse } from 'node:http';

// El inspector de la página lee esta cabecera. Nest ya eligió la ruta,
// pero el pipe todavía puede rechazar los datos antes de llamar al método.
@Injectable()
export class HandlerInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler) {
    const controller = context.getClass().name;
    const method = context.getHandler().name;
    const response = context.switchToHttp().getResponse<ServerResponse>();
    response.setHeader('X-Nest-Handler', `${controller}.${method}`);
    return next.handle();
  }
}
