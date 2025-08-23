import { betterAuth } from "better-auth"
import Database from "better-sqlite3"

// User interface matching your CMS needs
export interface User {
  id: string
  email: string
  name: string
  role: "admin" | "editor"
}

// Initialize database
const db = new Database("./cms.db")

// Better Auth configuration
export const auth = betterAuth({
  database: db,
  baseURL: process.env.BETTER_AUTH_URL || "http://localhost:3000",
  // Add trusted origins for CORS
  trustedOrigins: [
    "http://localhost:3000",
    "http://localhost:3001",
    "http://localhost:3002",
    "http://127.0.0.1:3000",
    "http://127.0.0.1:3001",
    "http://127.0.0.1:3002"
  ],
  emailAndPassword: {
    enabled: true,
    autoSignIn: true,
    requireEmailVerification: false
  },
  socialProviders: {
    github: {
      clientId: process.env.GITHUB_CLIENT_ID as string,
      clientSecret: process.env.GITHUB_CLIENT_SECRET as string
    },
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID as string,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET as string
    }
  },
  // Add user fields for role-based access
  user: {
    additionalFields: {
      role: {
        type: "string",
        defaultValue: "editor",
        required: false
      }
    }
  },
  // Set session configuration
  session: {
    expiresIn: 60 * 60 * 24 * 7, // 7 days
    updateAge: 60 * 60 * 24 // 24 hours
  }
})

// Export auth type for client usage
export type Auth = typeof auth
