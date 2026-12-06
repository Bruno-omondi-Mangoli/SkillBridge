import api from './api'
import type { CreateReviewData, Review } from '../types/reviews'

export async function createReview(
  requestId: number,
  data: CreateReviewData,
): Promise<Review> {
  const response = await api.post<Review>(
    `/reviews/requests/${requestId}`,
    data,
  )

  return response.data
}

export async function getProviderReviews(
  providerId: number,
): Promise<Review[]> {
  const response = await api.get<Review[]>(
    `/reviews/providers/${providerId}`,
  )

  return response.data
}