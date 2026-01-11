import { NextAuthOptions } from 'next-auth'
import CredentialsProvider from 'next-auth/providers/credentials'
import bcrypt from 'bcryptjs'
import prisma from './db'

export const authOptions: NextAuthOptions = {
  providers: [
    CredentialsProvider({
      name: 'credentials',
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Password', type: 'password' },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          throw new Error('Please enter email and password')
        }

        const user = await prisma.user.findUnique({
          where: { email: credentials.email },
        })

        if (!user) {
          throw new Error('No user found with this email')
        }

        const isValid = await bcrypt.compare(credentials.password, user.password)

        if (!isValid) {
          throw new Error('Invalid password')
        }

        return {
          id: user.id,
          email: user.email,
          name: user.name,
          isDesigner: user.isDesigner,
          isPrinter: user.isPrinter,
        }
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user, trigger, session }) {
      if (user) {
        token.id = user.id
        token.isDesigner = user.isDesigner
        token.isPrinter = user.isPrinter
      }
      if (trigger === 'update' && session) {
        token.isDesigner = session.isDesigner
        token.isPrinter = session.isPrinter
      }
      return token
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id as string
        session.user.isDesigner = token.isDesigner as boolean
        session.user.isPrinter = token.isPrinter as boolean
      }
      return session
    },
  },
  pages: {
    signIn: '/login',
    signOut: '/login',
    error: '/login',
  },
  session: {
    strategy: 'jwt',
    maxAge: 30 * 24 * 60 * 60, // 30 days
  },
  secret: process.env.NEXTAUTH_SECRET,
}

// Extend next-auth types
declare module 'next-auth' {
  interface User {
    id: string
    isDesigner: boolean
    isPrinter: boolean
  }

  interface Session {
    user: {
      id: string
      email: string
      name: string
      isDesigner: boolean
      isPrinter: boolean
    }
  }
}

declare module 'next-auth/jwt' {
  interface JWT {
    id: string
    isDesigner: boolean
    isPrinter: boolean
  }
}
