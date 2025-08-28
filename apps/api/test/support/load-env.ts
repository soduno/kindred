import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";

// Locally, tests use the repo's .env; in CI the variables come from the workflow.
const envFile = fileURLToPath(new URL("../../../../.env", import.meta.url));
if (existsSync(envFile)) process.loadEnvFile(envFile);

// Tests wipe tables, so they get their own database next to the one the app uses: some_platform_test.
const testDatabase = new URL(process.env.DATABASE_URL ?? "");
if (!testDatabase.pathname.endsWith("_test")) testDatabase.pathname += "_test";
process.env.DATABASE_URL = testDatabase.toString();
process.env.DIRECT_DATABASE_URL = testDatabase.toString();
