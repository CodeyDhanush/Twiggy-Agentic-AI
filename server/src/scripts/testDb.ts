import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { PGlite } from "@electric-sql/pglite";
import { PGLiteSocketServer } from "@electric-sql/pglite-socket";
import bcrypt from "bcryptjs";
import { loadAndValidateDataset } from "../services/dataset.js";
import { getCityCenter } from "../domain/normalizers.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export interface EmbeddedPgHandle {
  databaseUrl: string;
  db: PGlite;
  stop: () => Promise<void>;
}

/**
 * Starts a real PostgreSQL instance (PGlite WASM) over a local TCP socket so
 * Prisma Client, migrations, transactions, and row locks run identically to
 * Neon/Supabase PostgreSQL without needing a separate server installed locally.
 */
export async function startEmbeddedPostgres(port = 5439): Promise<EmbeddedPgHandle> {
  const db = new PGlite();
  await db.waitReady;

  const migrationPath = path.resolve(
    __dirname,
    "../../prisma/migrations/20261223000000_init/migration.sql"
  );
  const sql = fs.readFileSync(migrationPath, "utf-8");
  await db.exec(sql);

  const server = new PGLiteSocketServer({
    db,
    host: "127.0.0.1",
    port,
    inspect: false,
  });
  await server.start();

  const databaseUrl = `postgresql://postgres:postgres@127.0.0.1:${port}/postgres?sslmode=disable&connection_limit=1&pool_timeout=30`;
  process.env.DATABASE_URL = databaseUrl;

  return {
    databaseUrl,
    db,
    stop: async () => {
      await server.stop();
      await db.close();
    },
  };
}

/**
 * Fast bulk seed into the embedded PostgreSQL instance using the EXACT same
 * validated competition dataset (120 restaurants + 3,000 dishes).
 */
export async function seedEmbeddedPostgres(prisma: import("@prisma/client").PrismaClient) {
  const ds = loadAndValidateDataset();
  await prisma.restaurant.createMany({
    data: ds.restaurants,
    skipDuplicates: true,
  });
  const chunkSize = 250;
  for (let i = 0; i < ds.dishes.length; i += chunkSize) {
    await prisma.dish.createMany({
      data: ds.dishes.slice(i, i + chunkSize),
      skipDuplicates: true,
    });
  }
  const blr = getCityCenter("Bengaluru");
  const demoHash = await bcrypt.hash("TwiggyDemo@123", 10);
  await prisma.user.upsert({
    where: { email: "demo@twiggy.ai" },
    update: {},
    create: {
      email: "demo@twiggy.ai",
      passwordHash: demoHash,
      name: "Aarav Mehta (Demo)",
      city: "Bengaluru",
      address: blr.address,
      lat: blr.lat,
      lng: blr.lng,
      diet: "VEG",
      allergens: ["peanut"],
      defaultBudget: 500,
    },
  });
  return ds.stats;
}
