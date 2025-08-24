import { Injectable, type OnModuleDestroy } from "@nestjs/common";
import { PrismaClient, PrismaPg } from "@some/db";
import { AppConfig } from "../config/app.config.js";

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleDestroy {
  constructor(config: AppConfig) {
    super({ adapter: new PrismaPg({ connectionString: config.databaseUrl, max: config.databasePoolSize }) });
  }

  async onModuleDestroy() {
    await this.$disconnect();
  }
}
