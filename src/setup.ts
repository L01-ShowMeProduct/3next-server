import { INestApplication, ValidationPipe } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { rateLimit } from './shared/rate-limit';

/** Use the same validation and API contract in production and HTTP regression tests. */
export function configureApp(app: INestApplication): void {
  app.enableCors();
  app.use('/v2', rateLimit());
  app.use('/v2', (_req, res, next) => {
    res.setHeader('Cache-Control', 'private, no-store');
    next();
  });
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: false, transform: true }));
  const config = new DocumentBuilder()
    .setTitle('3Next API')
    .setDescription('Tasks and Captures. Deadlines are actual UTC instants; task lists include timeSemantics=utc. Use a unique, randomly generated 32-byte bearer secret (64 hex digits) per installation.')
    .setVersion('2.0')
    .addBearerAuth()
    .addTag('Tasks', 'Manage your tasks')
    .addTag('Captures', 'Capture text and parse into tasks')
    .build();
  SwaggerModule.setup('api', app, SwaggerModule.createDocument(app, config), {
    swaggerOptions: { persistAuthorization: false },
  });
}
