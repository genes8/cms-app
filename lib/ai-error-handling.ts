"use client"

import { useState, useEffect } from "react"
import { toast } from "sonner"
import { AlertTriangle, Wifi, WifiOff, Clock } from "lucide-react"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"

export interface AIError {
  type: 'network' | 'auth' | 'rate_limit' | 'quota' | 'validation' | 'server' | 'unknown'
  message: string
  code?: number
  retryable?: boolean
}

export class AIErrorHandler {
  static parseError(error: any): AIError {
    if (error?.code === 401) {
      return { type: 'auth', message: 'Authentication required', code: 401, retryable: false }
    }
    if (error?.code === 429) {
      return { type: 'rate_limit', message: 'Rate limit exceeded', code: 429, retryable: true }
    }
    if (error?.code >= 500) {
      return { type: 'server', message: 'Server error', code: error.code, retryable: true }
    }
    if (error?.name === 'NetworkError') {
      return { type: 'network', message: 'Network error', retryable: true }
    }
    return { type: 'unknown', message: error?.message || 'Unknown error', retryable: true }
  }
}

export function useAIErrorHandler() {
  const [error, setError] = useState<AIError | null>(null)

  const handleError = (error: any) => {
    const parsedError = AIErrorHandler.parseError(error)
    setError(parsedError)
    toast.error(parsedError.message)
  }

  const clearError = () => setError(null)

  return { error, handleError, clearError }
}

export function useAILoadingState() {
  const [isLoading, setIsLoading] = useState(false)
  const [operation, setOperation] = useState("")

  const startLoading = (op: string) => {
    setIsLoading(true)
    setOperation(op)
  }

  const stopLoading = () => {
    setIsLoading(false)
    setOperation("")
  }

  return { isLoading, operation, startLoading, stopLoading }
}

export function useNetworkStatus() {
  const [isOnline, setIsOnline] = useState(true)

  useEffect(() => {
    const handleOnline = () => setIsOnline(true)
    const handleOffline = () => setIsOnline(false)

    window.addEventListener('online', handleOnline)
    window.addEventListener('offline', handleOffline)

    return () => {
      window.removeEventListener('online', handleOnline)
      window.removeEventListener('offline', handleOffline)
    }
  }, [])

  return isOnline
}