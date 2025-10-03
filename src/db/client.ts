import Database from "better-sqlite3";
import { drizzle } from "drizzle-orm/better-sqlite3";
import { existsSync, mkdirSync } from "fs";
import { dirname } from "path";

const databaseFilePath = process.env.DATABASE_PATH ?? "./var/timetable.sqlite";

const dir = dirname(databaseFilePath);
if (!existsSync(dir)) {
    mkdirSync(dir, { recursive: true });
}

export const sqlite = new Database(databaseFilePath);
export const db = drizzle(sqlite);


