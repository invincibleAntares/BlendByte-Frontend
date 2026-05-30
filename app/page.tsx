"use client"

import { useAuth, useUser, SignInButton, SignOutButton } from '@clerk/nextjs'
import { useRouter } from 'next/navigation'
import { useEffect } from 'react'
import { verifyToken } from '@/lib/api'

export default function Home() {
  const { isSignedIn, getToken } = useAuth()
  const { user } = useUser()
  const router = useRouter()

  useEffect(() => {
    // Verify token with backend when user signs in
    const syncUserWithBackend = async () => {
      if (isSignedIn) {
        try {
          const token = await getToken()
          if (token) {
            await verifyToken(token)
          }
        } catch (error) {
          console.error('Failed to sync user with backend:', error)
        }
      }
    }

    syncUserWithBackend()
  }, [isSignedIn, getToken])

  const primaryButtonClass =
    'px-8 py-4 bg-purple-600 text-white rounded-lg font-semibold text-lg hover:bg-purple-700 transition-colors shadow-lg'
  const secondaryButtonClass =
    'px-8 py-4 bg-white text-purple-600 border-2 border-purple-600 rounded-lg font-semibold text-lg hover:bg-purple-50 transition-colors shadow-lg'

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-pink-50">
      <div className="container mx-auto px-4 py-8">
        <header className="flex justify-between items-center mb-16">
          <div className="text-2xl font-bold text-purple-600">
            BlendByte
          </div>
          {isSignedIn && (
            <div className="flex items-center gap-4">
              <span className="text-sm text-gray-600">
                {user?.emailAddresses[0]?.emailAddress}
              </span>
              <SignOutButton>
                <button className="px-4 py-2 text-sm text-gray-600 hover:text-gray-800 transition-colors">
                  Sign Out
                </button>
              </SignOutButton>
            </div>
          )}
        </header>

        <div className="max-w-4xl mx-auto text-center">
          <div className="space-y-8">
            <h1 className="text-5xl md:text-6xl font-bold text-gray-900 leading-tight">
              Find the perfect gift,
              <br />
              <span className="text-purple-600">powered by AI</span>
            </h1>

            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Start a new gift search or open your past gift sessions.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center pt-6">
              {isSignedIn ? (
                <button
                  onClick={() => router.push('/chat')}
                  className={primaryButtonClass}
                >
                  Find New Gift
                </button>
              ) : (
                <SignInButton mode="modal" forceRedirectUrl="/chat">
                  <button className={primaryButtonClass}>
                    Find New Gift
                  </button>
                </SignInButton>
              )}

              {isSignedIn ? (
                <button
                  onClick={() => router.push('/history')}
                  className={secondaryButtonClass}
                >
                  Past Gifts
                </button>
              ) : (
                <SignInButton mode="modal" forceRedirectUrl="/history">
                  <button className={secondaryButtonClass}>
                    Past Gifts
                  </button>
                </SignInButton>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
