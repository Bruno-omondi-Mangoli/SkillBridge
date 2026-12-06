
import type { ServiceListing } from './listings'

export interface MatchCategory {
  id: number
  name: string
}

export interface MatchSkill {
  id: number
  name: string
  categoryId: number
  categoryName: string
  yearsExperience: number
}

export interface MatchedProviderProfile {
  bio: string
  location: string
  serviceAreas: string[]
  averageRating: number
  reviewCount: number
  skills: MatchSkill[]
}

export interface MatchedProvider {
  id: number
  name: string
  profile: MatchedProviderProfile
}

export interface MatchScoreBreakdown {
  service: number
  location: number
  availability: number
  rating: number
  total: number
}

export interface ProviderMatch {
  provider: MatchedProvider
  listings: ServiceListing[]
  score: number
  scoreBreakdown: MatchScoreBreakdown
}

export interface MatchingResponse {
  category: MatchCategory
  requestedLocation: string
  requestedDate: string
  total: number
  data: ProviderMatch[]
}

export interface MatchingQuery {
  categoryId: number
  location: string
  date: string
}
