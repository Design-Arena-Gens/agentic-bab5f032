import NextAuth, { type NextAuthOptions } from "next-auth";
import Credentials from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { findUserByUsername, recordAudit } from "./storage";

export const authOptions: NextAuthOptions = {
  session: { strategy: "jwt" },
  pages: {
    signIn: "/login",
  },
  secret: process.env.NEXTAUTH_SECRET || "documentmanagement-secret-please-change",
  providers: [
    Credentials({
      name: "Credentials",
      credentials: {
        username: { label: "Username", type: "text" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.username || !credentials?.password) return null;
        const user = findUserByUsername(credentials.username);
        if (!user) return null;
        const ok = await bcrypt.compare(credentials.password, user.passwordHash);
        if (!ok) return null;
        recordAudit({ userId: user.id, action: "login", entity: "auth" });
        return { id: user.id, name: user.fullName, email: `${user.username}@local`, image: null } as any;
      },
    }),
  ],
  callbacks: {
    async jwt({ token }) {
      return token;
    },
    async session({ session, token }) {
      return { ...session, user: { ...session.user, id: token.sub } } as any;
    },
  },
};

export const { handlers: authHandlers } = NextAuth(authOptions as any);
