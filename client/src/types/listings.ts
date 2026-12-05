
export type ListingStatus = 'ACTIVE' | 'HIDDEN'

export interface ProviderSummary {
  id: number
  name: string
}

export interface Category {
  id: number
  name: string
  slug: string
  skills?: {
    id: number
    name: string
    categoryId: number
  }[]
}

export interface ServiceListing {
  id: number
  providerId: number
  categoryId: number
  title: string
  description: string
  price: number | null
  priceUnit: string | null
  location: string
  status: ListingStatus
  createdAt: string
  category: Category
  provider: ProviderSummary
}

export interface ListingsMeta {
  page: number
  limit: number
  total: number
  totalPages: number
}

export interface ListingsResponse {
  data: ServiceListing[]
  meta: ListingsMeta
}

export interface ListingsQuery {
  search?: string
  categoryId?: number
  location?: string
  page?: number
  limit?: number
}
