import { NestFactory } from "@nestjs/core";
import { Logger } from "@nestjs/common";
import { AppModule } from "../app.module";
import { SeederService } from "./seeder.service";

/**
 * Standalone seeding entrypoint: `npm run seed`.
 * (Seeding also runs automatically on application bootstrap.)
 */
async function run() {
  const app = await NestFactory.createApplicationContext(AppModule);
  try {
    await app.get(SeederService).seedAdmin();
  } catch (err) {
    new Logger("Seed").error(err);
    process.exitCode = 1;
  } finally {
    await app.close();
  }
}

void run();
