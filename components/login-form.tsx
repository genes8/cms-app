"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { authClient } from "@/lib/auth-client"
import { type User } from "@/lib/auth"
import { Lock, Mail, Eye, EyeOff, Github, CheckCircle, AlertCircle } from "lucide-react"

interface LoginFormProps {
  onLogin: (user: User) => void
}

export function LoginForm({ onLogin }: LoginFormProps) {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [name, setName] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState("")
  const [success, setSuccess] = useState("")
  const [mode, setMode] = useState<"signin" | "signup" | "reset">("signin")

  const handleSocialLogin = async (provider: "github" | "google") => {
    try {
      setIsLoading(true)
      setError("")
      
      console.log(`Initiating ${provider} login...`)
      
      // Use Better Auth's signIn.social method
      const result = await authClient.signIn.social({
        provider: provider,
        callbackURL: "/", // Redirect to home after successful login
        errorCallbackURL: "/?error=social_login_failed"
      })
      
      console.log(`${provider} login result:`, result)
      
      // The signIn.social method should automatically redirect to the OAuth provider
      // If we reach this point, the redirect should have already happened
      
    } catch (error) {
      console.error(`${provider} login error:`, error)
      setError(`Failed to sign in with ${provider}. Please make sure the OAuth app is configured correctly.`)
      setIsLoading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError("")
    setSuccess("")

    try {
      if (mode === "reset") {
        // Handle password reset
        const result = await authClient.forgetPassword({
          email,
          redirectTo: "/reset-password" // This will be handled by Better Auth
        })
        
        if (result.error) {
          setError(result.error.message || "Failed to send reset email")
        } else {
          setSuccess("Password reset email sent! Check your inbox and follow the instructions.")
        }
      } else if (mode === "signup") {
        // Validate passwords match
        if (password !== confirmPassword) {
          setError("Passwords do not match")
          return
        }

        // Sign up with Better Auth (email verification required)
        const result = await authClient.signUp.email({
          email,
          password,
          name: name || email,
          callbackURL: "/"
        })
        
        if (result.data?.user) {
          setSuccess("Account created! Please check your email and click the verification link before signing in.")
          // Switch to sign-in mode after successful registration
          setTimeout(() => {
            setMode("signin")
            setSuccess("")
          }, 3000)
        } else if (result.error) {
          setError(result.error.message || "Sign up failed")
        }
      } else {
        // Sign in with Better Auth
        const result = await authClient.signIn.email({
          email,
          password,
          callbackURL: "/"
        })
        
        if (result.data?.user) {
          // Login successful - force reload to update session
          window.location.href = "/"
        } else if (result.error) {
          // Handle email verification error specifically
          if (result.error.message?.includes("email") && result.error.message?.includes("verified")) {
            setError("Please verify your email address before signing in. Check your inbox for the verification link.")
          } else {
            setError(result.error.message || "Login failed")
          }
        }
      }
    } catch (err) {
      console.error("Authentication error:", err)
      setError("An unexpected error occurred")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <Card className="w-full max-w-md bg-card">
        <CardHeader className="text-center">
          <div className="mx-auto w-12 h-12 bg-primary rounded-full flex items-center justify-center mb-4">
            <Lock className="h-6 w-6 text-primary-foreground" />
          </div>
          <CardTitle className="text-2xl font-bold text-card-foreground">Universal CMS</CardTitle>
          <p className="text-muted-foreground">
            {mode === "signin" && "Sign in to your admin dashboard"}
            {mode === "signup" && "Create your admin account"}
            {mode === "reset" && "Reset your password"}
          </p>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            {success && (
              <Alert className="border-green-200 bg-green-50">
                <CheckCircle className="h-4 w-4 text-green-600" />
                <AlertDescription className="text-green-800">{success}</AlertDescription>
              </Alert>
            )}

            {mode === "signup" && (
              <div className="space-y-2">
                <label className="text-sm font-medium text-card-foreground">Name (Optional)</label>
                <div className="relative">
                  <Mail className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                  <Input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your name"
                    className="pl-10 bg-input"
                  />
                </div>
              </div>
            )}

            <div className="space-y-2">
              <label className="text-sm font-medium text-card-foreground">Email</label>
              <div className="relative">
                <Mail className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={
                    mode === "reset" ? "Enter your email to reset password" :
                    mode === "signin" ? "admin@cms.com" : "your@email.com"
                  }
                  className="pl-10 bg-input"
                  required
                />
              </div>
            </div>

            {mode !== "reset" && (
              <div className="space-y-2">
                <label className="text-sm font-medium text-card-foreground">Password</label>
                <div className="relative">
                  <Lock className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                  <Input
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    className="pl-10 pr-10 bg-input"
                    required
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="absolute right-0 top-0 h-full px-3 hover:bg-transparent"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4 text-muted-foreground" />
                    ) : (
                      <Eye className="h-4 w-4 text-muted-foreground" />
                    )}
                  </Button>
                </div>
              </div>
            )}

            {mode === "signup" && (
              <div className="space-y-2">
                <label className="text-sm font-medium text-card-foreground">Confirm Password</label>
                <div className="relative">
                  <Lock className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                  <Input
                    type={showPassword ? "text" : "password"}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Confirm your password"
                    className="pl-10 bg-input"
                    required
                  />
                </div>
              </div>
            )}

            <Button
              type="submit"
              className="w-full bg-primary text-primary-foreground hover:bg-primary/90"
              disabled={isLoading}
            >
              {isLoading ? (
                mode === "signin" ? "Signing in..." :
                mode === "signup" ? "Creating account..." : "Sending reset email..."
              ) : (
                mode === "signin" ? "Sign In" :
                mode === "signup" ? "Create Account" : "Send Reset Email"
              )}
            </Button>
          </form>

          {mode !== "reset" && (
            <div className="mt-4">
              {/* Social login options */}
              <>
                <div className="relative">
                  <div className="absolute inset-0 flex items-center">
                    <span className="w-full border-t" />
                  </div>
                  <div className="relative flex justify-center text-xs uppercase">
                    <span className="bg-card px-2 text-muted-foreground">Or continue with</span>
                  </div>
                </div>
                
                <div className="mt-4 grid grid-cols-2 gap-3">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => handleSocialLogin("github")}
                    disabled={isLoading}
                  >
                    <Github className="h-4 w-4 mr-2" />
                    GitHub
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => handleSocialLogin("google")}
                    disabled={isLoading}
                  >
                    <svg className="h-4 w-4 mr-2" viewBox="0 0 24 24">
                      <path fill="currentColor" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                      <path fill="currentColor" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                      <path fill="currentColor" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                      <path fill="currentColor" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                    </svg>
                    Google
                  </Button>
                </div>
              </>
            </div>
          )}

          <div className="mt-6 text-center space-y-2">
            {mode === "signin" && (
              <>
                <p className="text-sm text-muted-foreground">
                  Don't have an account? {" "}
                  <Button
                    variant="link"
                    className="p-0 h-auto font-medium text-primary hover:text-primary/80"
                    onClick={() => {
                      setMode("signup")
                      setError("")
                      setSuccess("")
                      setConfirmPassword("")
                      setName("")
                    }}
                  >
                    Create an account
                  </Button>
                </p>
                <p className="text-sm text-muted-foreground">
                  Forgot your password? {" "}
                  <Button
                    variant="link"
                    className="p-0 h-auto font-medium text-primary hover:text-primary/80"
                    onClick={() => {
                      setMode("reset")
                      setError("")
                      setSuccess("")
                      setPassword("")
                    }}
                  >
                    Reset password
                  </Button>
                </p>
              </>
            )}
            
            {mode === "signup" && (
              <p className="text-sm text-muted-foreground">
                Already have an account? {" "}
                <Button
                  variant="link"
                  className="p-0 h-auto font-medium text-primary hover:text-primary/80"
                  onClick={() => {
                    setMode("signin")
                    setError("")
                    setSuccess("")
                    setConfirmPassword("")
                    setName("")
                  }}
                >
                  Sign in instead
                </Button>
              </p>
            )}
            
            {mode === "reset" && (
              <p className="text-sm text-muted-foreground">
                Remember your password? {" "}
                <Button
                  variant="link"
                  className="p-0 h-auto font-medium text-primary hover:text-primary/80"
                  onClick={() => {
                    setMode("signin")
                    setError("")
                    setSuccess("")
                    setPassword("")
                  }}
                >
                  Back to sign in
                </Button>
              </p>
            )}
          </div>

          {mode === "signup" && (
            <div className="mt-4 p-4 bg-muted rounded-lg">
              <h4 className="text-sm font-medium text-card-foreground mb-2">Account Information</h4>
              <div className="space-y-1 text-xs text-muted-foreground">
                <div>Your first account will automatically have admin privileges</div>
                <div>You can create additional editor accounts later</div>
                <div>⚠️ You'll need to verify your email before signing in</div>
              </div>
            </div>
          )}

          {mode === "reset" && (
            <div className="mt-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
              <h4 className="text-sm font-medium text-blue-900 mb-2">Password Reset</h4>
              <div className="space-y-1 text-xs text-blue-800">
                <div>Enter your email address and we'll send you a reset link</div>
                <div>Check your spam folder if you don't see the email</div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
