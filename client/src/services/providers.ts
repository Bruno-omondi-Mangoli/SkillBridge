import api from './api'
import type {
  ProviderProfile,
  CreateProviderProfileData,
  UpdateProviderProfileData,
} from '../types/providers'

export async function getMyProviderProfile(): Promise<ProviderProfile | null> {
  const response = await api.get<ProviderProfile | null>(
    '/providers/me/profile',
  )

  return response.data
}

export async function createProviderProfile(
  data: CreateProviderProfileData,
): Promise<ProviderProfile> {
  const response = await api.post<ProviderProfile>(
    '/providers/me/profile',
    data,
  )

  return response.data
}

export async function updateProviderProfile(
  data: UpdateProviderProfileData,
): Promise<ProviderProfile> {
  const response = await api.patch<ProviderProfile>(
    '/providers/me/profile',
    data,
  )

  return response.data
}

export async function getPublicProviderProfile(
  userId: number,
): Promise<ProviderProfile> {
  const response = await api.get<ProviderProfile>(
    `/providers/${userId}/profile`,
  )

  return response.data
}
