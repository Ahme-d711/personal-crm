import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { spawn } from "node:child_process";
import Database from "better-sqlite3";

function resolveSqlitePath(databaseUrl) {
  const raw = (databaseUrl || "file:/data/personal-crm.db").trim();
  const stripped = raw.startsWith("file:") ? raw.slice("file:".length) : raw;
  return path.resolve(stripped);
}

function runMigrations(dbPath) {
  const dir = path.dirname(dbPath);
  fs.mkdirSync(dir, { recursive: true });

  const migrationsRoot = path.resolve(process.cwd(), "prisma/migrations");
  if (!fs.existsSync(migrationsRoot)) {
    return;
  }

  const db = new Database(dbPath);
  try {
    db.pragma("journal_mode = WAL");
    db.pragma("foreign_keys = ON");

    db.exec(`
      CREATE TABLE IF NOT EXISTS "_crm_applied_migrations" (
        "name" TEXT NOT NULL PRIMARY KEY,
        "applied_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
      );
    `);

    const hasContactTable = Boolean(
      db
        .prepare("SELECT name FROM sqlite_master WHERE type='table' AND name='Contact'")
        .get()
    );

    const migrationDirs = fs
      .readdirSync(migrationsRoot, { withFileTypes: true })
      .filter((entry) => entry.isDirectory())
      .map((entry) => entry.name)
      .sort();

    const isAppliedStmt = db.prepare(
      'SELECT 1 FROM "_crm_applied_migrations" WHERE "name" = ?'
    );
    const markAppliedStmt = db.prepare(
      'INSERT INTO "_crm_applied_migrations" ("name") VALUES (?)'
    );

    for (const migrationName of migrationDirs) {
      if (isAppliedStmt.get(migrationName)) {
        continue;
      }

      // If migrating an existing DB that was initialized via Prisma CLI directly
      if (hasContactTable && migrationName.endsWith("_init")) {
        markAppliedStmt.run(migrationName);
        continue;
      }

      const sqlFile = path.join(migrationsRoot, migrationName, "migration.sql");
      if (!fs.existsSync(sqlFile)) {
        continue;
      }

      const sql = fs.readFileSync(sqlFile, "utf8");
      const apply = db.transaction(() => {
        db.exec(sql);
        markAppliedStmt.run(migrationName);
      });
      apply();
      console.log(`[entrypoint] Applied migration: ${migrationName}`);
    }

    // Bootstrap single default admin account on first run if User table is empty
    const hasUserTable = Boolean(
      db
        .prepare("SELECT name FROM sqlite_master WHERE type='table' AND name='User'")
        .get()
    );
    if (hasUserTable) {
      const existing = db.prepare('SELECT COUNT(*) as count FROM "User"').get();
      if (existing && existing.count === 0) {
        const email = (
          process.env.ADMIN_EMAIL?.trim() || "admin@personal-crm.local"
        ).toLowerCase();
        const password = process.env.ADMIN_PASSWORD?.trim() || "Admin@12345";
        const name = process.env.ADMIN_NAME?.trim() || "Admin";
        const salt = crypto.randomBytes(16).toString("hex");
        const hash = crypto.scryptSync(password, salt, 64).toString("hex");
        const id = `usr_${crypto.randomBytes(12).toString("hex")}`;

        db.prepare(
          'INSERT INTO "User" ("id", "email", "name", "passwordHash", "createdAt", "updatedAt") VALUES (?, ?, ?, ?, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)'
        ).run(id, email, name, `${salt}:${hash}`);

        console.log(`[entrypoint] Created default admin account: ${email}`);
      }
    }
  } finally {
    db.close();
  }
}

const dbPath = resolveSqlitePath(process.env.DATABASE_URL);
runMigrations(dbPath);

const server = spawn(process.execPath, ["server.js"], {
  stdio: "inherit",
  env: process.env,
});

for (const signal of ["SIGINT", "SIGTERM"]) {
  process.on(signal, () => {
    server.kill(signal);
  });
}

server.on("exit", (code, signal) => {
  if (signal) {
    process.kill(process.pid, signal);
    return;
  }
  process.exit(code ?? 0);
});
