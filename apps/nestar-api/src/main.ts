import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { graphqlUploadExpress } from 'graphql-upload';
import * as express from 'express';
import * as path from 'path';
import { WsAdapter } from '@nestjs/platform-ws';
import helmet from 'helmet';
import { AppModule } from './app.module';
import { LoggingInterceptor } from './libs/interceptor/Logging.interceptor';
import { GlobalExceptionFilter } from './libs/exceptions/HttpExceptionFilter';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, {
    logger: ['log', 'warn', 'error'],
  });

  /* ── Security ─────────────────────────────────────────────────── */
  app.use(
    helmet({
      contentSecurityPolicy: process.env.NODE_ENV === 'production' ? undefined : false,
      crossOriginEmbedderPolicy: false,
      // Allow browsers on a different origin (localhost:3000) to load images from this server
      crossOriginResourcePolicy: { policy: 'cross-origin' },
    }),
  );

  app.enableCors({
    origin: process.env.CLIENT_URL?.split(',') ?? ['http://localhost:3000'],
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  });

  /* ── Validation ───────────────────────────────────────────────── */
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      transformOptions: { enableImplicitConversion: true },
    }),
  );

  /* ── Global exception filter ─────────────────────────────────── */
  app.useGlobalFilters(new GlobalExceptionFilter());

  /* ── Interceptors ─────────────────────────────────────────────── */
  app.useGlobalInterceptors(new LoggingInterceptor());

  /* ── File upload ──────────────────────────────────────────────── */
  app.use(
    graphqlUploadExpress({
      maxFileSize: 25_000_000, // 25 MB per file
      maxFiles: 5,
    }),
  );

  /* ── Static assets ────────────────────────────────────────────── */
  const uploadsDir = path.join(process.cwd(), 'uploads');
  app.use(
    '/uploads',
    (_req: express.Request, res: express.Response, next: express.NextFunction) => {
      res.setHeader('Cross-Origin-Resource-Policy', 'cross-origin');
      next();
    },
    express.static(uploadsDir),
  );

  /* ── WebSocket ────────────────────────────────────────────────── */
  app.useWebSocketAdapter(new WsAdapter(app));

  const port = process.env.PORT_API ?? 3009;
  await app.listen(port);
  console.log(`VELOPRIME API running on http://localhost:${port}/graphql`);
}

bootstrap();
