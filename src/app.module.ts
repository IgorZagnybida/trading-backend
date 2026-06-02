import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { EventEmitterModule } from "@nestjs/event-emitter";
import { APP_GUARD, APP_INTERCEPTOR } from "@nestjs/core";

import configuration from "./config/configuration";
import { validationSchema } from "./config/env.validation";
import { DatabaseModule } from "./database/database.module";

import { JwtAuthGuard } from "./common/guards/jwt-auth.guard";
import { RolesGuard } from "./common/guards/roles.guard";
import { LoggingInterceptor } from "./common/interceptors/logging.interceptor";

import { UsersModule } from "./modules/users/users.module";
import { AuthModule } from "./modules/auth/auth.module";
import { AdminModule } from "./modules/admin/admin.module";
import { SymbolsModule } from "./modules/symbols/symbols.module";
import { ClientModule } from "./modules/client/client.module";
import { BinanceProviderModule } from "./modules/binance-provider/binance-provider.module";
import { HealthModule } from "./modules/health/health.module";
import { SeederModule } from "./seeds/seeder.module";

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      load: [configuration],
      validationSchema,
    }),
    EventEmitterModule.forRoot(),
    DatabaseModule,

    UsersModule,
    AuthModule,
    SeederModule,
    SymbolsModule,
    AdminModule,
    ClientModule,
    BinanceProviderModule,
    HealthModule,
  ],
  providers: [
    { provide: APP_GUARD, useClass: JwtAuthGuard },
    { provide: APP_GUARD, useClass: RolesGuard },
    { provide: APP_INTERCEPTOR, useClass: LoggingInterceptor },
  ],
})
export class AppModule {}
