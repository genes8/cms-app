import { betterAuth } from "better-auth"
import Database from "better-sqlite3"
import { Resend } from "resend"

// User interface matching your CMS needs
export interface User {
  id: string
  email: string
  name: string
  role: "admin" | "editor"
}

// Initialize database
const db = new Database("./cms.db")

// Initialize Resend for email delivery (conditional)
const resend = process.env.RESEND_API_KEY ? new Resend(process.env.RESEND_API_KEY) : null

// Email sending function
const sendEmail = async (to: string, subject: string, html: string) => {
  if (resend && process.env.RESEND_API_KEY) {
    // Use Resend service
    return await resend.emails.send({
      from: process.env.EMAIL_FROM || "noreply@yourcms.com",
      to,
      subject,
      html
    })
  } else {
    // Fallback: log to console in development
    console.log(`\n--- EMAIL DEBUG ---`)
    console.log(`To: ${to}`)
    console.log(`Subject: ${subject}`)
    console.log(`HTML: ${html}`)
    console.log(`--- END EMAIL ---\n`)
    return { success: true }
  }
}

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
    autoSignIn: false, // Changed: Don't auto-sign in until email is verified
    requireEmailVerification: true, // Changed: Enable email verification
    sendResetPassword: async ({ user, url }: { user: any; url: string }) => {
      await sendEmail(
        user.email,
        "Reset your password",
        `
        <h2>Reset Your Password</h2>
        <p>Hi ${user.name || user.email},</p>
        <p>You requested to reset your password. Click the link below to set a new password:</p>
        <a href="${url}" style="background: #007bff; color: white; padding: 12px 24px; text-decoration: none; border-radius: 4px; display: inline-block;">Reset Password</a>
        <p>If you didn't request this, you can safely ignore this email.</p>
        <p>This link will expire in 1 hour.</p>
        `
      )
    },
    sendVerificationEmail: async ({ user, url }: { user: any; url: string }) => {
      await sendEmail(
        user.email,
        "Verify your email address",
        `
        <h2>Verify Your Email</h2>
        <p>Hi ${user.name || user.email},</p>
        <p>Thank you for signing up! Please verify your email address by clicking the link below:</p>
        <a href="${url}" style="background: #28a745; color: white; padding: 12px 24px; text-decoration: none; border-radius: 4px; display: inline-block;">Verify Email</a>
        <p>If you didn't create this account, you can safely ignore this email.</p>
        `
      )
    }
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
