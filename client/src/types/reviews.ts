export interface Review {
  id: number
  requestId: number
  authorId: number
  providerId: number
  rating: number
  comment: string | null
  createdAt: string
  author: {
    id: number
    name: string
  }
}

export interface CreateReviewData {
  rating: number
  comment?: string
}