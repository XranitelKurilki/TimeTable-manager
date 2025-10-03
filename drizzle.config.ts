import { defineConfig } from "drizzle-kit";

export default defineConfig({
    dialect: "sqlite",
    schema: "./src/db/schema.ts",
    out: "./drizzle",
    dbCredentials: {
        // Drizzle CLI не подхватывает .env по умолчанию — укажем прямой путь
        url: "./var/timetable.sqlite",
    },
});


