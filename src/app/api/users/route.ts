import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { logAudit } from "@/lib/audit";
import bcrypt from "bcryptjs";

export async function GET() {
  const session = await auth();
  if (!session?.user?.id || session.user.role !== "ADMIN") {
    return NextResponse.json({ error: "Acesso negado" }, { status: 403 });
  }

  const users = await db.user.findMany({
    select: { id: true, name: true, email: true, role: true, createdAt: true },
    orderBy: { createdAt: "desc" },
  });

  await logAudit({ userId: session.user.id, action: "DATA_VIEW", resource: "users_list" });

  return NextResponse.json(users);
}

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id || session.user.role !== "ADMIN") {
    return NextResponse.json({ error: "Acesso negado" }, { status: 403 });
  }

  const body = await req.json();
  const { name, email, password, role } = body;

  if (!name || !email || !password) {
    return NextResponse.json({ error: "Campos obrigatórios em falta" }, { status: 400 });
  }

  const existing = await db.user.findUnique({ where: { email } });
  if (existing) {
    return NextResponse.json({ error: "Email já registado" }, { status: 409 });
  }

  const hashed = await bcrypt.hash(password, 12);
  const ip = req.headers.get("x-forwarded-for") ?? "unknown";

  const user = await db.user.create({
    data: { name, email, password: hashed, role: role ?? "USER" },
    select: { id: true, name: true, email: true, role: true, createdAt: true },
  });

  await logAudit({
    userId: session.user.id,
    action: "USER_CREATED",
    resource: user.id,
    ipAddress: ip,
    details: `Utilizador ${email} criado com papel ${role}`,
  });

  return NextResponse.json(user, { status: 201 });
}
