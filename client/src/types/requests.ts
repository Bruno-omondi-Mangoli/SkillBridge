
import type { Category, ProviderSummary } from './listings'

export type RequestStatus =
  | 'PENDING'
  | 'ACCEPTED'
  | 'DECLINED'
  | 'COMPLETED'
  | 'CANCELLED'

export interface ServiceRequestListing {
  id: number
  title: string
  description: string
  price: number | null
  priceUnit: string | null
  location: string
  category: Category
  provider?: ProviderSummary
}

export interface ServiceRequest {
  id: number
  customerId: number
  listingId: number
  message: string
  preferredDate: string
  status: RequestStatus
  createdAt: string
  customer?: ProviderSummary
  listing: ServiceRequestListing
}

export interface CreateRequestData {
  listingId: number
  message: string
  preferredDate: string
}
