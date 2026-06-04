import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { authConfig } from "./auth.config";
import { db } from "./db";
import { logAudit } from "./audit";
import bcrypt from "bcryptjs";

export const { handlers, signIn, signOut, auth } = NextAuth({
  ...authConfig,
  providers: [
    Credentials({
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
        userAgent: {},
      },
      async authorize(credentials) {
        const email = credentials?.email as string;
        const password = credentials?.password as string;
        const userAgent = credentials?.userAgent as string | undefined;

        if (!email || !password) return null;

        const user = await db.user.findUnique({ where: { email } });

        if (!user) {
          await logAudit({ action: "LOGIN_FAILED", resource: email, userAgent, details: "Utilizador não encontrado" });
          return null;
        }

        const valid = await bcrypt.compare(password, user.password);

        if (!valid) {
          await logAudit({ userId: user.id, action: "LOGIN_FAILED", resource: email, userAgent, details: "Password incorrecta" });
          return null;
        }

        await logAudit({ userId: user.id, action: "LOGIN_SUCCESS", userAgent });

        return { id: user.id, name: user.name, email: user.email, role: user.role };
      },
    }),
  ],
});
