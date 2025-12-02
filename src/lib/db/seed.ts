import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import { subscriptionPlans } from "./schema";

async function seed() {
  if (!process.env.DATABASE_URL) {
    console.error("DATABASE_URL is not set");
    process.exit(1);
  }

  const sql = neon(process.env.DATABASE_URL);
  const db = drizzle(sql);

  console.log("Seeding subscription plans...");

  const plans = [
    { name: "Monthly", durationMonths: 1, price: "29.99", description: "1 month gym access" },
    { name: "Quarterly", durationMonths: 3, price: "79.99", description: "3 months gym access with 10% discount" },
    { name: "Yearly", durationMonths: 12, price: "299.99", description: "12 months gym access with 20% discount" },
  ];

  for (const plan of plans) {
    await db
      .insert(subscriptionPlans)
      .values(plan)
      .onConflictDoNothing();
  }

  console.log("Seed completed successfully!");
}

seed().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
