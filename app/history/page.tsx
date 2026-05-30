"use client"

import { useAuth } from '@clerk/nextjs'
import { useRouter } from 'next/navigation'
import { useEffect } from 'react'
import { verifyToken } from '@/lib/api'

export default function HistoryPage() {
  const { isLoaded, isSignedIn, getToken } = useAuth()
  const router = useRouter()

  useEffect(() => {
    const ensureAuthAndSync = async () => {
      if (!isLoaded) {
        return
      }

      if (!isSignedIn) {
        router.replace('/')
        return
      }

      try {
        const token = await getToken()
        if (token) {
          await verifyToken(token)
        }
      } catch {
        router.replace('/')
      }
    }

    ensureAuthAndSync()
  }, [isLoaded, isSignedIn, getToken, router])

  if (!isLoaded) {
    return null
  }

  if (!isSignedIn) {
    return null
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-6xl mx-auto">
          <div className="mb-8">
            <button
              onClick={() => router.push('/')}
              className="text-purple-600 hover:text-purple-700 font-medium"
            >
              ← Back to Home
            </button>
          </div>

          <div className="bg-white rounded-lg shadow-lg p-8">
            <h1 className="text-3xl font-bold text-gray-900 mb-6">
              Past Gift Searches
            </h1>
            
            <div className="text-center py-12">
              <p className="text-gray-600 text-lg">
                Search history coming in Phase 8
              </p>
              <p className="text-gray-500 mt-2">
                This is where past searches and recommendations will be displayed
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
