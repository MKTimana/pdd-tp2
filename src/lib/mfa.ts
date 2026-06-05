import crypto from "crypto";
import bcrypt from "bcryptjs";
import { db } from "./db";

/** Tempo de validade do código MFA (5 minutos). */
export const MFA_CODE_TTL_MS = 5 * 60 * 1000;
/** Número máximo de tentativas de verificação por desafio. */
export const MFA_MAX_ATTEMPTS = 5;

/**
 * Gera um código MFA de 6 dígitos usando uma fonte criptograficamente segura.
 */
export function generateMfaCode(): string {
  return crypto.randomInt(0, 1_000_000).toString().padStart(6, "0");
}

/**
 * Cria um novo desafio MFA para o utilizador, invalidando quaisquer desafios
 * activos anteriores. Devolve o código em texto claro (apenas para apresentação
 * mock nesta demonstração) e o instante de expiração.
 */
export async function createMfaChallenge(userId: string): Promise<{ code: string; expiresAt: Date }> {
  // Invalida desafios activos anteriores para garantir um único código válido.
  await db.mfaChallenge.updateMany({
    where: { userId, consumed: false },
    data: { consumed: true },
  });

  const code = generateMfaCode();
  const codeHash = await bcrypt.hash(code, 10);
  const expiresAt = new Date(Date.now() + MFA_CODE_TTL_MS);

  await db.mfaChallenge.create({
    data: { userId, codeHash, expiresAt },
  });

  return { code, expiresAt };
}

export type MfaVerifyResult =
  | { ok: true }
  | { ok: false; reason: "NO_CHALLENGE" | "EXPIRED" | "TOO_MANY_ATTEMPTS" | "INVALID" };

/**
 * Verifica um código MFA contra o desafio activo mais recente do utilizador.
 * Trata códigos inexistentes, expirados, com excesso de tentativas e inválidos.
 */
export async function verifyMfaChallenge(userId: string, code: string): Promise<MfaVerifyResult> {
  const challenge = await db.mfaChallenge.findFirst({
    where: { userId, consumed: false },
    orderBy: { createdAt: "desc" },
  });

  if (!challenge) return { ok: false, reason: "NO_CHALLENGE" };

  if (challenge.expiresAt.getTime() < Date.now()) {
    await db.mfaChallenge.update({ where: { id: challenge.id }, data: { consumed: true } });
    return { ok: false, reason: "EXPIRED" };
  }

  if (challenge.attempts >= MFA_MAX_ATTEMPTS) {
    await db.mfaChallenge.update({ where: { id: challenge.id }, data: { consumed: true } });
    return { ok: false, reason: "TOO_MANY_ATTEMPTS" };
  }

  const valid = await bcrypt.compare(code, challenge.codeHash);
  if (!valid) {
    await db.mfaChallenge.update({
      where: { id: challenge.id },
      data: { attempts: { increment: 1 } },
    });
    return { ok: false, reason: "INVALID" };
  }

  // Código válido: consome o desafio (uso único).
  await db.mfaChallenge.update({ where: { id: challenge.id }, data: { consumed: true } });
  return { ok: true };
}
