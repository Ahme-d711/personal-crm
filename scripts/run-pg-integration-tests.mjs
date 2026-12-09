import { execFileSync } from "node:child_process";

const CONTAINER_NAME = `personal-crm-pg-test-${process.pid}`;
const HOST_PORT = "55432";
const TEST_URL = `postgresql://crm_test:crm_test@127.0.0.1:${HOST_PORT}/crm_test?sslmode=disable`;

function run(cmd, args, env = process.env) {
  execFileSync(cmd, args, { stdio: "inherit", env });
}

function waitForPostgres(maxAttempts = 30) {
  for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
    try {
      execFileSync(
        "docker",
        ["exec", CONTAINER_NAME, "pg_isready", "-U", "crm_test", "-d", "crm_test"],
        { stdio: "ignore" }
      );
      return;
    } catch {
      Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 500);
    }
  }
  throw new Error("Timed out waiting for disposable PostgreSQL test container.");
}

let containerStarted = false;

try {
  execFileSync("docker", ["info"], { stdio: "ignore" });

  console.log(`[pg-test] Starting disposable PostgreSQL container (${CONTAINER_NAME})...`);
  run("docker", [
    "run",
    "--rm",
    "-d",
    "--name",
    CONTAINER_NAME,
    "-p",
    `127.0.0.1:${HOST_PORT}:5432`,
    "-e",
    "POSTGRES_USER=crm_test",
    "-e",
    "POSTGRES_PASSWORD=crm_test",
    "-e",
    "POSTGRES_DB=crm_test",
    "postgres:16-alpine",
  ]);
  containerStarted = true;

  waitForPostgres();

  const testEnv = {
    ...process.env,
    DIRECT_URL: TEST_URL,
    DATABASE_URL: TEST_URL,
    TEST_DATABASE_URL: TEST_URL,
  };

  console.log("[pg-test] Applying PostgreSQL migrations...");
  run("npx", ["prisma", "migrate", "deploy"], testEnv);

  console.log("[pg-test] Running PostgreSQL integration tests...");
  run("npx", ["vitest", "run", "src/lib/db/crm.integration.test.ts"], testEnv);
} finally {
  if (containerStarted) {
    console.log(`[pg-test] Cleaning up disposable container (${CONTAINER_NAME})...`);
    try {
      execFileSync("docker", ["rm", "-f", CONTAINER_NAME], { stdio: "ignore" });
    } catch {
      // Container already removed
    }
  }
}
