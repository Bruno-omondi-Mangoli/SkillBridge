
import api from './api'
import type { MatchingQuery, MatchingResponse } from '../types/matching'

export async function getMatches(
  query: MatchingQuery,
): Promise<MatchingResponse> {
  const response = await api.get<MatchingResponse>('/matches', {
    params: query,
  })

  return response.data
}
