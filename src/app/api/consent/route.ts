import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { logAudit } from "@/lib/audit";

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Não autenticado" }, { status: 401 });
  }

  const consent = await db.consentRecord.findUnique({
    where: { userId: session.user.id },
  });

  return NextResponse.json(consent ?? { essential: true, analytics: false, marketing: false, functional: false });
}

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Não autenticado" }, { status: 401 });
  }

  const body = await req.json();
  const { analytics, marketing, functional } = body;
  const ip = req.headers.get("x-forwarded-for") ?? "unknown";

  const consent = await db.consentRecord.upsert({
    where: { userId: session.user.id },
    update: { analytics: !!analytics, marketing: !!marketing, functional: !!functional, ipAddress: ip },
    create: {
      userId: session.user.id,
      essential: true,
      analytics: !!analytics,
      marketing: !!marketing,
      functional: !!functional,
      ipAddress: ip,
    },
  });

  await logAudit({
    userId: session.user.id,
    action: "CONSENT_UPDATED",
    ipAddress: ip,
    details: JSON.stringify({ analytics, marketing, functional }),
  });

  return NextResponse.json(consent);
}
