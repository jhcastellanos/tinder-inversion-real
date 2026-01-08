import NextAuth from "next-auth";
import Google from "next-auth/providers/google";
import { PrismaAdapter } from "@auth/prisma-adapter";
import { prisma } from "@/lib/prisma";

export const { handlers, signIn, signOut, auth } = NextAuth({
  adapter: PrismaAdapter(prisma),
  providers: [
    Google({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    }),
  ],
  callbacks: {
    async session({ session, user }) {
      if (session.user) {
        session.user.id = user.id;
        
        // Get profile info
        const profile = await prisma.profile.findUnique({
          where: { userId: user.id },
          select: { profileComplete: true },
        });
        
        session.user.profileComplete = profile?.profileComplete ?? false;
      }
      return session;
    },
    async signIn({ user, account }) {
      // Initialize display name from Google if new user
      if (account?.provider === "google" && user.email) {
        const existingProfile = await prisma.profile.findUnique({
          where: { userId: user.id },
        });

        if (!existingProfile && user.name) {
          await prisma.profile.create({
            data: {
              userId: user.id,
              displayName: user.name,
              dateOfBirth: new Date(), // Placeholder, will be updated in onboarding
              age: 0,
              gender: "OTHER",
              city: "",
              state: "",
              bio: "",
              profileComplete: false,
            },
          });
        }
      }
      return true;
    },
  },
  pages: {
    signIn: "/",
  },
  session: {
    strategy: "database",
  },
});
