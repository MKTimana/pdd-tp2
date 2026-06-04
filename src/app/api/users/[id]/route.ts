import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { logAudit } from "@/lib/audit";

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session?.user?.id || session.user.role !== "ADMIN") {
    return NextResponse.json({ error: "Acesso negado" }, { status: 403 });
  }

  const { id } = await params;
  const body = await req.json();
  const { role } = body;

  if (!["ADMIN", "EDITOR", "USER"].includes(role)) {
    return NextResponse.json({ error: "Papel inválido" }, { status: 400 });
  }

  const user = await db.user.update({
    where: { id },
    data: { role },
    select: { id: true, name: true, email: true, role: true },
  });

  const ip = req.headers.get("x-forwarded-for") ?? "unknown";
  await logAudit({
    userId: session.user.id,
    action: "DATA_EDIT",
    resource: `user:${id}`,
    ipAddress: ip,
    details: `Papel alterado para ${role}`,
  });

  return NextResponse.json(user);
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session?.user?.id || session.user.role !== "ADMIN") {
    return NextResponse.json({ error: "Acesso negado" }, { status: 403 });
  }

  const { id } = await params;

  if (id === session.user.id) {
    return NextResponse.json({ error: "Não pode eliminar a sua própria conta" }, { status: 400 });
  }

  await db.user.delete({ where: { id } });

  const ip = req.headers.get("x-forwarded-for") ?? "unknown";
  await logAudit({
    userId: session.user.id,
    action: "USER_DELETED",
    resource: `user:${id}`,
    ipAddress: ip,
  });

  return NextResponse.json({ message: "Utilizador eliminado" });
}
