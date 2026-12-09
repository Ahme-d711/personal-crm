import "dotenv/config";

const varName = process.argv[2];
if (!varName) {
  console.error("Usage: node scripts/require-env.mjs <ENV_VAR_NAME>");
  process.exit(1);
}

const primary = process.env[varName]?.trim();
const fallback =
  varName === "DIRECT_URL" ? process.env.DATABASE_URL?.trim() : undefined;
const value = primary || fallback;

if (!value) {
  console.error(
    `[db preflight] Missing required environment variable: ${varName}.\n` +
      `Configure ${varName} in your local .env file (see .env.example) before running this command.`
  );
  process.exit(1);
}

if (
  value.includes("USER:PASSWORD") ||
  value.includes("placeholder:placeholder") ||
  value.startsWith("file:")
) {
  console.error(
    `[db preflight] ${varName} does not look like a valid PostgreSQL connection string.\n` +
      `Replace any placeholder or legacy SQLite value with your Prisma Postgres connection string.`
  );
  process.exit(1);
}

if (!primary && fallback) {
  console.warn(
    `[db preflight] ${varName} is not set; falling back to DATABASE_URL for this CLI run.`
  );
}
