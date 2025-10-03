import { migrate } from "drizzle-orm/better-sqlite3/migrator";
import { db, sqlite } from "./client";
import { existsSync, mkdirSync } from "fs";
import { dirname } from "path";

const dbFile = process.env.DATABASE_PATH ?? "./var/timetable.sqlite";

const dir = dirname(dbFile);
if (!existsSync(dir)) {
    mkdirSync(dir, { recursive: true });
}

async function main() {
    migrate(db, { migrationsFolder: "./drizzle" });
    sqlite.close();
}

void main();


