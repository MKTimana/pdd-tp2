import { db } from "./db";

export type AuditAction =
  | "LOGIN_SUCCESS"
  | "LOGIN_FAILED"
  | "LOGOUT"
  | "ACCESS_DENIED"
  | "DATA_VIEW"
  | "DATA_EDIT"
  | "CONSENT_UPDATED"
  | "ACCOUNT_CREATED"
  | "PASSWORD_CHANGED"
  | "USER_CREATED"
  | "USER_DELETED"
  | "MFA_ISSUED"
  | "MFA_SUCCESS"
  | "MFA_FAILED";

export async function logAudit({
  userId,
  action,
  resource,
  ipAddress,
  userAgent,
  details,
}: {
  userId?: string;
  action: AuditAction;
  resource?: string;
  ipAddress?: string;
  userAgent?: string;
  details?: string;
}) {
  await db.auditLog.create({
    data: { userId, action, resource, ipAddress, userAgent, details },
  });
}
