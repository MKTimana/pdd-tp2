import "dotenv/config";
import { PrismaClient } from "@prisma/client";
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import bcrypt from "bcryptjs";
import path from "path";

const dbPath = path.resolve("dev.db");
const adapter = new PrismaBetterSqlite3({ url: `file:${dbPath}` });
const db = new PrismaClient({ adapter });

async function main() {
  const users = [
    { name: "Administrador", email: "admin@pdd.isutc.ac.mz", password: "Admin@2026", role: "ADMIN" },
    { name: "Editor Teste", email: "editor@pdd.isutc.ac.mz", password: "Editor@2026", role: "EDITOR" },
    { name: "Milton Timana", email: "milton@pdd.isutc.ac.mz", password: "Milton@2026", role: "USER" },
    { name: "Alardo Sulumide", email: "alardo@pdd.isutc.ac.mz", password: "Alardo@2026", role: "USER" },
  ];

  for (const u of users) {
    const hashed = await bcrypt.hash(u.password, 12);
    await db.user.upsert({
      where: { email: u.email },
      update: {},
      create: { name: u.name, email: u.email, password: hashed, role: u.role },
    });
    console.log(`  ✓ ${u.email} (${u.role})`);
  }
}

main()
  .catch(console.error)
  .finally(() => db.$disconnect());
