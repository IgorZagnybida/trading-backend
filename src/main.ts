import { NestFactory } from "@nestjs/core";
import { ValidationPipe, Logger } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { DocumentBuilder, SwaggerModule } from "@nestjs/swagger";
import cookieParser from "cookie-parser";
import { AppModule } from "./app.module";

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const config = app.get(ConfigService);

  app.use(cookieParser());

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      transformOptions: { enableImplicitConversion: true },
    }),
  );

  app.enableCors({
    origin: config.get<string>("clientOrigin"),
    credentials: true,
  });

  const swaggerConfig = new DocumentBuilder()
    .setTitle("Trading API")
    .setDescription("Auth, RBAC, Symbols, Socket.IO + Binance provider")
    .setVersion("1.0")
    .addCookieAuth("access_token", { type: "apiKey" }, "access_token")
    .addCookieAuth("refresh_token", { type: "apiKey" }, "refresh_token")
    .build();
  const document = SwaggerModule.createDocument(app, swaggerConfig);
  SwaggerModule.setup("docs", app, document);

  const port = config.get<number>("port") ?? 3000;
  await app.listen(port, "0.0.0.0");
  Logger.log(
    `API running on http://localhost:${port} (docs: /docs)`,
    "Bootstrap",
  );
}
void bootstrap();
