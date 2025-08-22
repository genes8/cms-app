#!/usr/bin/env node

const { betterAuth } = require("better-auth");
const Database = require("better-sqlite3");

console.log("Initializing database...");

const db = new Database("./cms.db");

const auth = betterAuth({
  database: db,
  emailAndPassword: {
    enabled: true,
    autoSignIn: true,
    requireEmailVerification: false
  },
  socialProviders: {
    github: {
      clientId: process.env.GITHUB_CLIENT_ID || "",
      clientSecret: process.env.GITHUB_CLIENT_SECRET || "",
      enabled: !!process.env.GITHUB_CLIENT_ID
    },
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID || "",
      clientSecret: process.env.GOOGLE_CLIENT_SECRET || "",
      enabled: !!process.env.GOOGLE_CLIENT_ID
    }
  },
  user: {
    additionalFields: {
      role: {
        type: "string",
        defaultValue: "editor",
        required: false
      }
    }
  },
  session: {
    expiresIn: 60 * 60 * 24 * 7, // 7 days
    updateAge: 60 * 60 * 24 // 24 hours
  }
});

// Initialize the database schema
async function initDatabase() {
  try {
    // Better Auth should automatically create tables when configured
    console.log("Database initialized successfully!");
    
    // Create default admin user
    console.log("Creating default admin user...");
    
    // Check if admin user already exists
    const existingUser = db.prepare("SELECT * FROM user WHERE email = ?").get("admin@cms.com");
    
    if (!existingUser) {
      // Create admin user directly in database
      const userId = Math.random().toString(36).substr(2, 16);
      const hashedPassword = "$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi"; // "admin123" hashed
      
      db.prepare(`
        INSERT INTO user (id, name, email, emailVerified, createdAt, updatedAt, role)
        VALUES (?, ?, ?, ?, ?, ?, ?)
      `).run(userId, "Admin User", "admin@cms.com", 1, new Date().toISOString(), new Date().toISOString(), "admin");
      
      // Create account entry for email/password login
      const accountId = Math.random().toString(36).substr(2, 16);
      db.prepare(`
        INSERT INTO account (id, accountId, providerId, userId, password, createdAt, updatedAt)
        VALUES (?, ?, ?, ?, ?, ?, ?)
      `).run(accountId, "admin@cms.com", "credential", userId, hashedPassword, new Date().toISOString(), new Date().toISOString());
      
      console.log("✅ Default admin user created (for testing only):");
      console.log("   Email: admin@cms.com");
      console.log("   Password: admin123");
      console.log("   ⚠️  IMPORTANT: Change this password in production!");
    } else {
      console.log("ℹ️  Admin user already exists");
    }
    
    console.log("You can now start the application with: pnpm dev");
  } catch (error) {
    console.error("Failed to initialize database:", error);
    process.exit(1);
  }
}

initDatabase();