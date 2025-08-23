import { NextResponse } from "next/server"
import { auth } from "@/lib/auth"

export async function GET() {
  try {
    // Test if auth object is working
    console.log('Auth object:', typeof auth)
    console.log('Auth baseURL:', auth.options?.baseURL)
    console.log('BETTER_AUTH_URL env var:', process.env.BETTER_AUTH_URL)
    console.log('NEXT_PUBLIC_APP_URL env var:', process.env.NEXT_PUBLIC_APP_URL)
    
    return NextResponse.json({
      success: true,
      message: "Auth test successful",
      baseURL: auth.options?.baseURL,
      hasHandler: typeof auth.handler === 'function',
      envVars: {
        BETTER_AUTH_URL: process.env.BETTER_AUTH_URL,
        NEXT_PUBLIC_APP_URL: process.env.NEXT_PUBLIC_APP_URL
      }
    })
  } catch (error) {
    console.error('Auth test error:', error)
    return NextResponse.json({
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 })
  }
}