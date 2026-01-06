import bcrypt from "bcryptjs";
import { PrismaClient } from "@prisma/client";
import { randomUUID } from "crypto"; // For generating unique IDs

const prisma = new PrismaClient();

async function main() {
  // Hash password securely
  const hashedPassword = await bcrypt.hash("password123", 12);

  // Generate a unique ID for the user (or use a fixed string for seeding)
  const userId = randomUUID();

  // Upsert user to avoid duplicates
  const user = await prisma.user.upsert({
    where: { id: userId },
    update: {}, // do nothing if user exists
    create: {
      id: userId,          // required
      email: "test@example.com",
      name: "Test User",
      password: hashedPassword,
    },
  });

  console.log("✅ User created or already exists:", user);
}

main()
  .catch((error) => {
    console.error("❌ Error creating user:", error);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
