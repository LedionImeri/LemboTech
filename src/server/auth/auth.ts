import "server-only";
import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { authenticate, CREDENTIALS, LoginError } from "./credentials";

/**
 * The session cookie only says who signed in and when. Role and account status are
 * read from the database on every request; see `session.ts`.
 *
 * Auth.js's HTTP endpoints are deliberately not exposed: signing in and out happens
 * through server actions only.
 */
export const { auth, signIn, signOut } = NextAuth({
  session: { strategy: "jwt", maxAge: 7 * 24 * 60 * 60 },
  pages: { signIn: "/hyr" },
  providers: [
    Credentials({
      id: CREDENTIALS,
      credentials: { email: {}, password: {} },
      authorize: async (credentials, request) => ({
        id: await authenticate(credentials, request.headers),
      }),
    }),
  ],
  callbacks: {
    jwt({ token, user }) {
      return user ? { sub: user.id, signedInAt: Date.now() } : token;
    },
    session({ session, token }) {
      return {
        expires: session.expires,
        userId: token.sub,
        signedInAt: token.signedInAt,
      };
    },
  },
  logger: {
    error(error) {
      // A wrong password is not a server error.
      if (!(error instanceof LoginError)) console.error(error);
    },
  },
});
