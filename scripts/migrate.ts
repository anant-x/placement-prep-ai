import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { neon } from "@neondatabase/serverless";

const connectionString = process.env.DATABASE_URL || process.env.POSTGRES_URL;

if (!connectionString) {
  throw new Error("DATABASE_URL or POSTGRES_URL is required to run migrations.");
}

async function main() {
  const sql = neon(connectionString as string);
  const migrationsDirectory = path.join(process.cwd(), "db", "migrations");

  await sql.query(`
    CREATE TABLE IF NOT EXISTS prepsetu_schema_migrations (
      name TEXT PRIMARY KEY,
      applied_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `);

  const files = (await readdir(migrationsDirectory))
    .filter((file) => file.endsWith(".sql"))
    .sort((left, right) => left.localeCompare(right));

  const appliedRows = (await sql.query(
    "SELECT name FROM prepsetu_schema_migrations"
  )) as Array<{ name: string }>;
  const applied = new Set(appliedRows.map((row) => row.name));

  for (const file of files) {
    if (applied.has(file)) continue;

    const source = await readFile(path.join(migrationsDirectory, file), "utf8");
    const statements = source
      .split(/^-- migrate:split\s*$/m)
      .map((statement) => statement.trim())
      .filter(Boolean);

    await sql.transaction([
      ...statements.map((statement) => sql.query(statement)),
      sql.query(
        "INSERT INTO prepsetu_schema_migrations (name) VALUES ($1)",
        [file]
      )
    ]);
    console.info(`Applied migration ${file}`);
  }

  console.info(`Database migrations are current (${files.length} files).`);
}

main().catch((error) => {
  console.error("Database migration failed", error);
  process.exitCode = 1;
});
