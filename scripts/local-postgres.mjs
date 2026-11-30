import fs from "fs";
import path from "path";
import EmbeddedPostgres from "embedded-postgres";

const dbDir = path.join(process.cwd(), ".pgdata");
const isInitialized = fs.existsSync(path.join(dbDir, "PG_VERSION"));

const pg = new EmbeddedPostgres({
  databaseDir: dbDir,
  user: "strioveda",
  password: "strioveda_dev_pass",
  port: 5432,
  persistent: true,
  initdbFlags: ["--encoding=UTF8", "--locale=C"],
});

async function start() {
  if (!isInitialized) {
    console.log("Initializing local UTF-8 PostgreSQL cluster in .pgdata...");
    await pg.initialise();
  }

  await pg.start();
  console.log("Local PostgreSQL started on port 5432.");

  try {
    await pg.createDatabase("strioveda");
    console.log("Created database 'strioveda'.");
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    if (!msg.includes("already exists")) {
      console.log("Database check:", msg);
    }
  }

  console.log("STRIOVEDA PostgreSQL is ready.");
}

process.on("SIGINT", async () => {
  await pg.stop();
  process.exit(0);
});

process.on("SIGTERM", async () => {
  await pg.stop();
  process.exit(0);
});

start().catch((err) => {
  console.error("Failed to start local PostgreSQL:", err);
  process.exit(1);
});
