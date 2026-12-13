import { join } from 'node:path';
import { StandardSchemaValidationPipe } from '@nestjs/common';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { z } from 'zod';

// La aplicación y las pruebas HTTP comparten la misma configuración.
export function configureApp(app: NestExpressApplication) {
  z.config(z.locales.es());
  app.useGlobalPipes(new StandardSchemaValidationPipe());
  app.useStaticAssets(join(import.meta.dirname, '..', 'public'));
}
