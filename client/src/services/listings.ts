
import api from './api'
import type {
  Category,
  ListingsQuery,
  ListingsResponse,
  ServiceListing,
} from '../types/listings'

export interface CreateListingInput {
  categoryId: number
  title: string
  description: string
  price?: number
  priceUnit?: string
  location: string
}

export async function getListings(
  query: ListingsQuery = {},
): Promise<ListingsResponse> {
  const response = await api.get<ListingsResponse>('/listings', {
    params: query,
  })

  return response.data
}

export async function getListingById(
  id: number,
): Promise<ServiceListing> {
  const response = await api.get<ServiceListing>(`/listings/${id}`)

  return response.data
}

export async function getCategories(): Promise<Category[]> {
  const response = await api.get<Category[]>('/categories')

  return response.data
}

export async function createListing(
  listing: CreateListingInput,
): Promise<ServiceListing> {
  const response = await api.post<ServiceListing>('/listings', listing)

  return response.data
}
