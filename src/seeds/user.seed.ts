import { db } from "../db/mysql";
import bcrypt from "bcrypt";

export async function seedUsers() {
  console.log("Seeding users...");
  const passwordHash = await bcrypt.hash("123456", 10);

  await db.query(`
    INSERT INTO users (role, email, password)
    VALUES
    (?, ?, ?),
    (?, ?, ?),
    (?, ?, ?)
  `, [
    "admin", "admin@test.com", passwordHash,
    "user", "user1@test.com", passwordHash,
    "user", "user2@test.com", passwordHash,
  ]);

  console.log("Users seeded");
}