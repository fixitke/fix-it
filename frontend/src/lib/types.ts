export const CATEGORIES = ['WATER', 'WASTE', 'FLOODING', 'ROADS', 'OTHER'] as const
export const STATUSES = ['OPEN', 'IN_PROGRESS', 'RESOLVED'] as const

export type Category = (typeof CATEGORIES)[number]
export type Status = (typeof STATUSES)[number]

export interface Report {
  id: number
  title: string
  description: string
  category: Category
  status: Status
  location: string
  latitude: number | null
  longitude: number | null
  photoUrl: string | null
  createdAt: string
}

export interface ReportsPage {
  data: Report[]
  total: number
  page: number
}

export interface Stats {
  byCategory: Record<Category, number>
  byStatus: Record<Status, number>
  total: number
}

export interface CreateReportInput {
  title: string
  description: string
  category: Category
  location: string
  latitude?: number
  longitude?: number
  photoUrl?: string
}

export interface LoginResponse {
  token: string
  user: { id: number; email: string; role: 'ADMIN' }
}

export const CATEGORY_LABELS: Record<Category, string> = {
  WATER: 'Water',
  WASTE: 'Waste',
  FLOODING: 'Flooding',
  ROADS: 'Roads',
  OTHER: 'Other',
}

export const STATUS_LABELS: Record<Status, string> = {
  OPEN: 'Open',
  IN_PROGRESS: 'In progress',
  RESOLVED: 'Resolved',
}
