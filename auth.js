import NextAuth from 'next-auth'
import GitHub from 'next-auth/providers/github'

export const { handlers, auth, signIn, signOut } = NextAuth({
  providers: [GitHub],
  session: { strategy: 'jwt' },
  callbacks: {
  jwt({ token, account }) {
    // only present at sign-in; store GitHub's permanent numeric id
    if (account?.provider === 'github') token.uid = `github:${account.providerAccountId}`
    return token
  },
  session({ session, token }) {
    if (session.user) session.user.id = token.uid || token.sub
    return session
  },
},
})