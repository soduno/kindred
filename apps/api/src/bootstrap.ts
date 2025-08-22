import cookie from "@fastify/cookie";
import multipart from "@fastify/multipart";
import { NestFactory } from "@nestjs/core";
import { FastifyAdapter, type NestFastifyApplication } from "@nestjs/platform-fastify";
import { WsAdapter } from "@nestjs/platform-ws";
import { MEDIA_MAX_BYTES } from "@some/contracts";
import { AppModule } from "./app.module.js";
import { AppConfig } from "./config/app.config.js";

export async function createApp(config: AppConfig = new AppConfig(), opts: { logger?: boolean } = {}) {
  const app = await NestFactory.create<NestFastifyApplication>(
    AppModule.forRoot(config),
    new FastifyAdapter({ trustProxy: true, bodyLimit: 1024 * 1024 }),
    { logger: opts.logger === false ? false : undefined, bufferLogs: true },
  );
  await app.register(cookie);
  // A file bigger than the limit fails with 413 instead of being cut off.
  await app.register(multipart, { limits: { fileSize: MEDIA_MAX_BYTES, files: 1 }, throwFileSizeLimit: true });
  // @fastify/cors only allows GET, HEAD and POST unless told otherwise.
  app.enableCors({
    origin: config.webOrigin,
    credentials: true,
    methods: ["GET", "HEAD", "POST", "PUT", "PATCH", "DELETE"],
  });
  app.useWebSocketAdapter(new WsAdapter(app));
  app.enableShutdownHooks();
  return app;
}
