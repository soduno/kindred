import { type DynamicModule, Global, Module } from "@nestjs/common";
import { AppConfig } from "./app.config.js";

@Global()
@Module({})
export class ConfigModule {
  /** Pass a config in tests; production reads and validates process.env. */
  static forRoot(config: AppConfig = new AppConfig()): DynamicModule {
    return { module: ConfigModule, providers: [{ provide: AppConfig, useValue: config }], exports: [AppConfig] };
  }
}
