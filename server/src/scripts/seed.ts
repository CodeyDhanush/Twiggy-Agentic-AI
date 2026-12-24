import "dotenv/config";
import bcrypt from "bcryptjs";
import { prisma, disconnectPrisma } from "../db/prisma.js";
import { loadAndValidateDataset } from "../services/dataset.js";
import { getCityCenter } from "../domain/normalizers.js";

async function seed(): Promise<void> {
  console.log("Loading & validating Twiggy Genie competition dataset...");
  const dataset = loadAndValidateDataset();
  console.log("Dataset stats:", dataset.stats);

  if (dataset.stats.orphanDishes > 0) {
    throw new Error(`Found ${dataset.stats.orphanDishes} orphan dishes with missing restaurant_id`);
  }

  // Fast idempotent bulk insert preserving exact IDs (R001..R120)
  const restInserted = await prisma.restaurant.createMany({
    data: dataset.restaurants,
    skipDuplicates: true,
  });

  // Fast idempotent bulk insert in chunks preserving exact IDs (D0001..D3000)
  const chunkSize = 250;
  let dishInserted = 0;
  for (let i = 0; i < dataset.dishes.length; i += chunkSize) {
    const chunk = dataset.dishes.slice(i, i + chunkSize);
    const res = await prisma.dish.createMany({
      data: chunk,
      skipDuplicates: true,
    });
    dishInserted += res.count;
  }

  // Seed one demo user account for local walkthroughs (non-privileged standard user)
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

  const [totalRests, totalDishes] = await Promise.all([
    prisma.restaurant.count(),
    prisma.dish.count(),
  ]);

  console.log(
    `Seed complete: inserted ${restInserted.count} restaurants (${totalRests} total), ${dishInserted} dishes (${totalDishes} total).`
  );
}

seed()
  .catch((err) => {
    console.error("Seed failed:", err);
    process.exit(1);
  })
  .finally(async () => {
    await disconnectPrisma();
  });
