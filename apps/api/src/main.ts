import "reflect-metadata";
import { createApp } from "./bootstrap.js";
import { AppConfig } from "./config/app.config.js";

const config = new AppConfig();
const app = await createApp(config);
await app.listen({ port: config.port, host: "0.0.0.0" });
