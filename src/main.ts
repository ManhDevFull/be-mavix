import { NestFactory } from "@nestjs/core";
import { AppModule } from "./app.module";
import { appEnv } from "./env";

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.enableCors({
    origin: appEnv.frontendUrl
  });

  await app.listen(appEnv.backendPort);
}

void bootstrap();
