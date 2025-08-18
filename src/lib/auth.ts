import NextAuth, { type NextAuthOptions } from 'next-auth';
import Credentials from 'next-auth/providers/credentials';
import { prisma } from '@/lib/prisma';
import bcrypt from 'bcrypt';

export const authOptions: NextAuthOptions = {
  providers: [
    Credentials({
      name: 'credentials',
      credentials: { email: {}, password: {} },
      async authorize(credentials) {
        const email = String(credentials?.email || '').toLowerCase().trim();
        const pass = String(credentials?.password || '');
        const user = await prisma.user.findUnique({ where: { email } });
        if (!user) return null;
        const ok = await bcrypt.compare(pass, user.passwordHash);
        if (!ok) return null;
        // devolva role para cair no token
        return { id: String(user.id), name: user.name, email: user.email, role: user.role };
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) token.role = (user as any).role;  // salva role no JWT
      return token;
    },
    async session({ session, token }) {
      (session as any).role = token.role;         // expõe role na sessão (lado servidor/cliente)
      return session;
    },
  },
  pages: { signIn: '/login' },
};
