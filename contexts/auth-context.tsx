"use client"

import { createContext, useContext, useEffect, useState, type ReactNode } from "react"

export interface User {
  id: string
  email: string
  name: string
  role: "customer" | "operator" | "admin" | "superadmin"
  createdAt: string
}

interface AuthContextType {
  user: User | null
  isLoading: boolean
  login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>
  register: (
    email: string,
    password: string,
    name: string,
    role?: string,
  ) => Promise<{ success: boolean; error?: string }>
  logout: () => void
  refreshToken: () => Promise<boolean>
  requestPasswordReset: (email: string) => Promise<{ success: boolean; error?: string }>
  resetPassword: (token: string, newPassword: string) => Promise<{ success: boolean; error?: string }>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  const refreshTokens = async (): Promise<boolean> => {
    try {
      const refreshToken = localStorage.getItem("dyno-refresh-token")
      if (!refreshToken) return false

      const response = await fetch('/api/auth/refresh', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ refreshToken }),
      })

      const data = await response.json()

      if (data.success) {
        setUser(data.user)
        localStorage.setItem("dyno-user", JSON.stringify(data.user))
        localStorage.setItem("dyno-access-token", data.accessToken)
        localStorage.setItem("dyno-refresh-token", data.refreshToken)
        return true
      } else {
        return false
      }
    } catch (error) {
      console.error("Token refresh error:", error)
      return false
    }
  }

  useEffect(() => {
    // Check for existing session on mount
    const checkAuth = async () => {
      const accessToken = localStorage.getItem("dyno-access-token")
      const refreshToken = localStorage.getItem("dyno-refresh-token")
      
      if (accessToken && refreshToken) {
        try {
          // Try to refresh token to validate session
          const refreshSuccess = await refreshTokens()
          if (!refreshSuccess) {
            // Clear invalid tokens
            localStorage.removeItem("dyno-access-token")
            localStorage.removeItem("dyno-refresh-token")
            localStorage.removeItem("dyno-user")
          }
        } catch (error) {
          console.error("Auth check error:", error)
          localStorage.removeItem("dyno-access-token")
          localStorage.removeItem("dyno-refresh-token")
          localStorage.removeItem("dyno-user")
        }
      }
      setIsLoading(false)
    }

    checkAuth()
  }, [])

  const login = async (email: string, password: string): Promise<{ success: boolean; error?: string }> => {
    setIsLoading(true)

    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password }),
      })

      const data = await response.json()

      if (data.success) {
        setUser(data.user)
        localStorage.setItem("dyno-user", JSON.stringify(data.user))
        localStorage.setItem("dyno-access-token", data.accessToken)
        localStorage.setItem("dyno-refresh-token", data.refreshToken)
        setIsLoading(false)
        return { success: true }
      } else {
        setIsLoading(false)
        return { success: false, error: data.error || "Login failed" }
      }
    } catch (error) {
      console.error("Login error:", error)
      setIsLoading(false)
      return { success: false, error: "Network error. Please try again." }
    }
  }

  const register = async (
    email: string,
    password: string,
    name: string,
    role = "customer",
  ): Promise<{ success: boolean; error?: string }> => {
    setIsLoading(true)

    try {
      const response = await fetch('/api/auth/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password, name, role }),
      })

      const data = await response.json()

      if (data.success) {
        setUser(data.user)
        localStorage.setItem("dyno-user", JSON.stringify(data.user))
        localStorage.setItem("dyno-access-token", data.accessToken)
        localStorage.setItem("dyno-refresh-token", data.refreshToken)
        setIsLoading(false)
        return { success: true }
      } else {
        setIsLoading(false)
        return { success: false, error: data.error || "Registration failed" }
      }
    } catch (error) {
      console.error("Registration error:", error)
      setIsLoading(false)
      return { success: false, error: "Network error. Please try again." }
    }
  }

  const requestPasswordReset = async (email: string): Promise<{ success: boolean; error?: string }> => {
    try {
      const response = await fetch('/api/auth/request-reset', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email }),
      })

      const data = await response.json()

      return {
        success: data.success,
        error: data.error
      }
    } catch (error) {
      console.error("Password reset request error:", error)
      return { success: false, error: "Network error. Please try again." }
    }
  }

  const resetPassword = async (token: string, newPassword: string): Promise<{ success: boolean; error?: string }> => {
    try {
      const response = await fetch('/api/auth/reset-password', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ token, newPassword }),
      })

      const data = await response.json()

      return {
        success: data.success,
        error: data.error
      }
    } catch (error) {
      console.error("Password reset error:", error)
      return { success: false, error: "Network error. Please try again." }
    }
  }

  const logout = () => {
    setUser(null)
    localStorage.removeItem("dyno-user")
    localStorage.removeItem("dyno-access-token")
    localStorage.removeItem("dyno-refresh-token")
  }

  return <AuthContext.Provider value={{ 
    user, 
    isLoading, 
    login, 
    register, 
    logout, 
    refreshToken: refreshTokens,
    requestPasswordReset,
    resetPassword 
  }}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider")
  }
  return context
}
