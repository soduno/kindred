import { execSync } from "node:child_process";
import "./load-env.js";

/** Creates the test database if needed and brings it up to the latest migration, once per run. */
export default function setup() {
  execSync("pnpm --filter @some/db migrate:deploy", { stdio: "ignore", env: process.env });
}
