import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { db } from "@/lib/db";
import { logAudit } from "@/lib/audit";
import { createMfaChallenge } from "@/lib/mfa";

/**
 * Passo 1 do login: valida email + password e, em caso de sucesso, emite um
 * desafio MFA de 6 dígitos. NÃO cria sessão — a sessão só é criada no passo 2
 * (signIn) após verificação do código.
 *
 * Nota: por ser uma demonstração sem integração com SMS/e-mail, o código é
 * devolvido em `demoCode` apenas para apresentação no ecrã (mock).
 */
export async function POST(req: NextRequest) {
  const { email, password } = await req.json();
  const userAgent = req.headers.get("user-agent") ?? undefined;
  const ip = req.headers.get("x-forwarded-for") ?? req.headers.get("x-real-ip") ?? "unknown";

  if (!email || !password) {
    return NextResponse.json({ error: "Campos obrigatórios em falta." }, { status: 400 });
  }

  const user = await db.user.findUnique({ where: { email } });
  if (!user) {
    await logAudit({ action: "LOGIN_FAILED", resource: email, ipAddress: ip, userAgent, details: "Utilizador não encontrado" });
    // Mensagem genérica para não revelar se o email existe.
    return NextResponse.json({ error: "Email ou password incorrectos." }, { status: 401 });
  }

  const valid = await bcrypt.compare(password, user.password);
  if (!valid) {
    await logAudit({ userId: user.id, action: "LOGIN_FAILED", resource: email, ipAddress: ip, userAgent, details: "Password incorrecta" });
    return NextResponse.json({ error: "Email ou password incorrectos." }, { status: 401 });
  }

  const { code, expiresAt } = await createMfaChallenge(user.id);

  await logAudit({ userId: user.id, action: "MFA_ISSUED", ipAddress: ip, userAgent, details: "Código MFA gerado" });

  return NextResponse.json({
    ok: true,
    // DEMO ONLY — em produção este código seria enviado por SMS/app autenticadora
    // e nunca devolvido na resposta.
    demoCode: code,
    expiresAt: expiresAt.toISOString(),
  });
}
