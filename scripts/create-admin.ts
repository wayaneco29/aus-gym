import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import { hash } from "bcryptjs";
import { admins } from "../src/lib/db/schema";
import * as readline from "readline";

async function createAdmin() {
  if (!process.env.DATABASE_URL) {
    console.error("DATABASE_URL is not set");
    process.exit(1);
  }

  const args = process.argv.slice(2);
  let email: string | undefined;
  let password: string | undefined;

  // Parse command line arguments
  for (let i = 0; i < args.length; i++) {
    if (args[i] === "--email" && args[i + 1]) {
      email = args[i + 1];
      i++;
    } else if (args[i] === "--password" && args[i + 1]) {
      password = args[i + 1];
      i++;
    }
  }

  // If not provided via args, prompt interactively
  if (!email || !password) {
    const rl = readline.createInterface({
      input: process.stdin,
      output: process.stdout,
    });

    const question = (prompt: string): Promise<string> => {
      return new Promise((resolve) => {
        rl.question(prompt, resolve);
      });
    };

    if (!email) {
      email = await question("Enter admin email: ");
    }
    if (!password) {
      password = await question("Enter admin password (min 8 chars): ");
    }

    rl.close();
  }

  if (!email || !password) {
    console.error("Email and password are required");
    process.exit(1);
  }

  if (password.length < 8) {
    console.error("Password must be at least 8 characters");
    process.exit(1);
  }

  const sql = neon(process.env.DATABASE_URL);
  const db = drizzle(sql);

  console.log(`Creating admin user: ${email}...`);

  const passwordHash = await hash(password, 10);

  try {
    await db.insert(admins).values({
      email,
      passwordHash,
    });

    console.log("Admin user created successfully!");
  } catch (error: unknown) {
    if (error instanceof Error && error.message.includes("unique")) {
      console.error("An admin with this email already exists");
    } else {
      console.error("Failed to create admin:", error);
    }
    process.exit(1);
  }
}

createAdmin().catch((err) => {
  console.error("Error:", err);
  process.exit(1);
});
