'use client'

import React, { createContext, useContext, useEffect, useState } from 'react'
import { User } from 'firebase/auth'
import { authService } from '@kupi-auto/lib'
import type { AuthUser, AuthState } from '@kupi-auto/types'

interface AuthContextType extends AuthState {
  signUp: (data: any) => Promise<AuthUser>
  signIn: (data: any) => Promise<AuthUser>
  signInWithGoogle: () => Promise<AuthUser>
  signInWithApple: () => Promise<AuthUser>
  signOut: () => Promise<void>
  updateProfile: (data: any) => Promise<void>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [authState, setAuthState] = useState<AuthState>({
    user: null,
    isLoading: true,
    error: null,
  })

  useEffect(() => {
    // Skip auth setup if Firebase is not configured
    if (!authService) {
      setAuthState(prev => ({
        ...prev,
        user: null,
        isLoading: false,
      }))
      return
    }

    const unsubscribe = authService.onAuthStateChange((user) => {
      setAuthState(prev => ({
        ...prev,
        user,
        isLoading: false,
      }))
    })

    return () => unsubscribe()
  }, [])

  const signUp = async (data: any): Promise<AuthUser> => {
    try {
      setAuthState(prev => ({ ...prev, isLoading: true, error: null }))
      const user = await authService.signUp(data)
      return user
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Sign up failed'
      setAuthState(prev => ({ ...prev, error: errorMessage, isLoading: false }))
      throw error
    }
  }

  const signIn = async (data: any): Promise<AuthUser> => {
    try {
      setAuthState(prev => ({ ...prev, isLoading: true, error: null }))
      const user = await authService.signIn(data)
      return user
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Sign in failed'
      setAuthState(prev => ({ ...prev, error: errorMessage, isLoading: false }))
      throw error
    }
  }

  const signInWithGoogle = async (): Promise<AuthUser> => {
    try {
      setAuthState(prev => ({ ...prev, isLoading: true, error: null }))
      const user = await authService.signInWithGoogle()
      return user
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Google sign in failed'
      setAuthState(prev => ({ ...prev, error: errorMessage, isLoading: false }))
      throw error
    }
  }

  const signInWithApple = async (): Promise<AuthUser> => {
    try {
      setAuthState(prev => ({ ...prev, isLoading: true, error: null }))
      const user = await authService.signInWithApple()
      return user
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Apple sign in failed'
      setAuthState(prev => ({ ...prev, error: errorMessage, isLoading: false }))
      throw error
    }
  }

  const signOut = async (): Promise<void> => {
    try {
      setAuthState(prev => ({ ...prev, isLoading: true, error: null }))
      await authService.signOut()
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Sign out failed'
      setAuthState(prev => ({ ...prev, error: errorMessage, isLoading: false }))
      throw error
    }
  }

  const updateProfile = async (data: any): Promise<void> => {
    try {
      setAuthState(prev => ({ ...prev, isLoading: true, error: null }))
      await authService.updateUserProfile(data)
      setAuthState(prev => ({ ...prev, isLoading: false }))
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Profile update failed'
      setAuthState(prev => ({ ...prev, error: errorMessage, isLoading: false }))
      throw error
    }
  }

  const value: AuthContextType = {
    ...authState,
    signUp,
    signIn,
    signInWithGoogle,
    signInWithApple,
    signOut,
    updateProfile,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}