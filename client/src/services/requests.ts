
import api from './api'
import type {
  CreateRequestData,
  ServiceRequest,
} from '../types/requests'

export async function createRequest(
  data: CreateRequestData,
): Promise<ServiceRequest> {
  const response = await api.post<ServiceRequest>('/requests', data)
  return response.data
}

export async function getMyRequests(): Promise<ServiceRequest[]> {
  const response = await api.get<ServiceRequest[]>('/requests/mine')
  return response.data
}

export async function getIncomingRequests(): Promise<ServiceRequest[]> {
  const response = await api.get<ServiceRequest[]>('/requests/incoming')
  return response.data
}

export async function acceptRequest(id: number): Promise<ServiceRequest> {
  const response = await api.patch<ServiceRequest>(`/requests/${id}/accept`)
  return response.data
}

export async function declineRequest(id: number): Promise<ServiceRequest> {
  const response = await api.patch<ServiceRequest>(`/requests/${id}/decline`)
  return response.data
}

export async function completeRequest(id: number): Promise<ServiceRequest> {
  const response = await api.patch<ServiceRequest>(`/requests/${id}/complete`)
  return response.data
}

export async function cancelRequest(id: number): Promise<ServiceRequest> {
  const response = await api.patch<ServiceRequest>(`/requests/${id}/cancel`)
  return response.data
}
