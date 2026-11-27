/**
 * Upserts src/data/businesses.ts into MongoDB.
 * Usage: npm run seed   (reads MONGODB_URI from .env.local)
 * After seeding, edit records in the database (Atlas UI / Compass) and no code changes are needed.
 */
import mongoose from "mongoose";
import { SEED_BUSINESSES } from "../src/data/businesses";
import { BusinessModel } from "../src/lib/models/Business";

async function main() {
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error("MONGODB_URI is not set (put it in .env.local)");
  await mongoose.connect(uri);
  for (const { id, ...rest } of SEED_BUSINESSES) {
    await BusinessModel.updateOne({ businessId: id }, { $set: { businessId: id, ...rest } }, { upsert: true });
  }
  console.log(`Upserted ${SEED_BUSINESSES.length} businesses.`);
  await mongoose.disconnect();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
