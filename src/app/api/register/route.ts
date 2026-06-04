import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { db } from "@/lib/db";
import { logAudit } from "@/lib/audit";

export async function POST(req: NextRequest) {
  const body = await req.json();
  const { name, email, password } = body;

  if (!name || !email || !password) {
    return NextResponse.json({ error: "Campos obrigatórios em falta" }, { status: 400 });
  }

  if (password.length < 8) {
    return NextResponse.json({ error: "A password deve ter pelo menos 8 caracteres" }, { status: 400 });
  }

  const existing = await db.user.findUnique({ where: { email } });
  if (existing) {
    return NextResponse.json({ error: "Email já registado" }, { status: 409 });
  }

  const hashed = await bcrypt.hash(password, 12);
  const ip = req.headers.get("x-forwarded-for") ?? req.headers.get("x-real-ip") ?? "unknown";

  const user = await db.user.create({
    data: { name, email, password: hashed, role: "USER" },
  });

  await logAudit({
    userId: user.id,
    action: "ACCOUNT_CREATED",
    ipAddress: ip,
    details: `Conta criada para ${email}`,
  });

  return NextResponse.json({ message: "Conta criada com sucesso" }, { status: 201 });
}
