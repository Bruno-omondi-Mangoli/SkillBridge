import { beforeEach, describe, expect, it, vi } from 'vitest'
import api from './api'
import { getMatches } from './matching'

vi.mock('./api', () => ({
  default: {
    get: vi.fn(),
  },
}))

const query = {
  categoryId: 2,
  location: 'Benoni',
  date: '2026-12-10',
}

const matchingResponse = {
  category: {
    id: 2,
    name: 'Repairs',
  },
  requestedLocation: 'Benoni',
  requestedDate: '2026-12-10',
  total: 1,
  data: [],
}

describe('getMatches', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('sends the correct query parameters to the API', async () => {
    vi.mocked(api.get).mockResolvedValueOnce({
      data: matchingResponse,
    } as never)

    await getMatches(query)

    expect(api.get).toHaveBeenCalledWith('/matches', {
      params: query,
    })
  })

  it('returns the matching data received from the API', async () => {
    vi.mocked(api.get).mockResolvedValueOnce({
      data: matchingResponse,
    } as never)

    const result = await getMatches(query)

    expect(result).toEqual(matchingResponse)
  })

  it('propagates API errors', async () => {
    const error = new Error('Network error')

    vi.mocked(api.get).mockRejectedValueOnce(error)

    await expect(getMatches(query)).rejects.toBe(error)
  })
})
