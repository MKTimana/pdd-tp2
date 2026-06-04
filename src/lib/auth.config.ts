import type { NextAuthConfig } from "next-auth";

export const authConfig: NextAuthConfig = {
  session: { strategy: "jwt", maxAge: 60 * 60 * 2 },
  providers: [],
  pages: {
    signIn: "/login",
    error: "/login",
  },
  callbacks: {
    authorized({ auth, request }) {
      const isLoggedIn = !!auth?.user;
      const { pathname } = request.nextUrl;

      const PUBLIC = ["/login", "/register", "/api/auth"];
      if (PUBLIC.some((p) => pathname.startsWith(p))) return true;
      if (!isLoggedIn) return false;

      const role = (auth?.user as { role?: string })?.role ?? "USER";

      if (pathname.startsWith("/admin") && role !== "ADMIN") return Response.redirect(new URL("/dashboard?error=access_denied", request.url));
      if (pathname.startsWith("/editor") && !["ADMIN", "EDITOR"].includes(role)) return Response.redirect(new URL("/dashboard?error=access_denied", request.url));

      return true;
    },
    async jwt({ token, user }) {
      if (user) {
        token.role = (user as { role?: string }).role;
        token.id = user.id;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id as string;
        session.user.role = token.role as string;
      }
      return session;
    },
  },
};
