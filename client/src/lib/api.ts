import type {
  Category,
  CreateReportInput,
  LoginResponse,
  Report,
  ReportsPage,
  Stats,
  Status,
} from './types'

const BASE_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:3000/api'
const TOKEN_KEY = 'fixit_token'

export const auth = {
  getToken: () => localStorage.getItem(TOKEN_KEY),
  setToken: (token: string) => localStorage.setItem(TOKEN_KEY, token),
  clear: () => localStorage.removeItem(TOKEN_KEY),
}

export class ApiError extends Error {
  statusCode: number
  constructor(message: string, statusCode: number) {
    super(message)
    this.statusCode = statusCode
  }
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const headers = new Headers(options.headers)
  if (options.body) headers.set('Content-Type', 'application/json')
  const token = auth.getToken()
  if (token) headers.set('Authorization', `Bearer ${token}`)

  let res: Response
  try {
    res = await fetch(`${BASE_URL}${path}`, { ...options, headers })
  } catch {
    throw new ApiError('Cannot reach the server. Check your connection and try again.', 0)
  }

  if (!res.ok) {
    // An expired or invalid token: clear it and tell the app to log out.
    if (res.status === 401 && token) {
      auth.clear()
      window.dispatchEvent(new Event('fixit:unauthorized'))
    }
    // Backend errors look like { message, statusCode }
    const body = await res.json().catch(() => null)
    throw new ApiError(body?.message ?? 'Something went wrong', res.status)
  }
  return res.json() as Promise<T>
}

export interface ReportFilters {
  category?: Category
  status?: Status
  page?: number
  limit?: number
}

export const api = {
  getReports(filters: ReportFilters = {}) {
    const params = new URLSearchParams()
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== '') params.set(key, String(value))
    })
    return request<ReportsPage>(`/reports?${params}`)
  },
  getReport: (id: number) => request<Report>(`/reports/${id}`),
  createReport: (input: CreateReportInput) =>
    request<Report>('/reports', { method: 'POST', body: JSON.stringify(input) }),
  getStats: () => request<Stats>('/stats'),
  login: (email: string, password: string) =>
    request<LoginResponse>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),
  updateStatus: (id: number, status: Status) =>
    request<Report>(`/reports/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    }),
}
