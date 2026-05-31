/**
 * API Client for BlendByte Backend
 * Handles all communication with FastAPI backend
 */

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'

type ApiOptions = {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'
  token?: string
  body?: unknown
}

async function apiRequest<T>(path: string, options: ApiOptions = {}): Promise<T> {
  const { method = 'GET', token, body } = options
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
  }

  if (token) {
    headers.Authorization = `Bearer ${token}`
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
    cache: 'no-store',
  })

  if (!response.ok) {
    let details = ''
    try {
      const errorBody = await response.json()
      details = errorBody?.detail ? ` - ${errorBody.detail}` : ''
    } catch {
      // ignore non-JSON error bodies
    }

    if (response.status === 401 && typeof window !== 'undefined') {
      window.location.href = '/'
    }

    throw new Error(`API request failed (${response.status})${details}`)
  }

  return (await response.json()) as T
}

/**
 * API functions
 */

export interface User {
  id: string
  clerk_user_id: string
  email: string
  name: string
  last_login: string
  total_searches: number
  created_at: string
}

export interface VerifyTokenResponse {
  success: boolean
  message: string
  user: User | null
}

export type IntakeMessage = {
  role: 'user' | 'assistant'
  content: string
}

export interface Agent1ChatResponse {
  is_complete: boolean
  next_question: string | null
  recipient_profile: Record<string, unknown> | null
  messages: IntakeMessage[]
}

/**
 * Verify Clerk token and sync user with backend
 */
export async function verifyToken(token: string): Promise<VerifyTokenResponse> {
  return apiRequest<VerifyTokenResponse>('/api/v1/auth/verify', {
    method: 'POST',
    token,
    body: {},
  })
}

/**
 * Get current user information
 */
export async function getCurrentUser(token: string): Promise<User> {
  return apiRequest<User>('/api/v1/auth/me', {
    method: 'GET',
    token,
  })
}

/**
 * Health check
 */
export async function healthCheck(): Promise<{ status: string }> {
  return apiRequest<{ status: string }>('/health')
}

/**
 * Agent 1 conversational intake
 */
export async function runAgent1Chat(
  token: string,
  messages: IntakeMessage[]
): Promise<Agent1ChatResponse> {
  return apiRequest<Agent1ChatResponse>('/api/v1/agent1/chat', {
    method: 'POST',
    token,
    body: { messages },
  })
}
