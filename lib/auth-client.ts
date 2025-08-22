import { createAuthClient } from "better-auth/react"

// Determine the correct API URL based on environment
const getBaseURL = () => {
  // If NEXT_PUBLIC_APP_URL is set, use it
  if (process.env.NEXT_PUBLIC_APP_URL) {
    return process.env.NEXT_PUBLIC_APP_URL
  }
  
  // In development, use the same origin as the current page
  if (typeof window !== 'undefined') {
    return window.location.origin
  }
  
  // Fallback for server-side rendering
  return "http://localhost:3000"
}

export const authClient = createAuthClient({
  baseURL: getBaseURL()
})

// Export specific methods for convenience
export const { signIn, signUp, signOut, useSession } = authClient