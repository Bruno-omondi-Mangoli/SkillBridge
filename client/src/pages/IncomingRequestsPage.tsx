
import { useEffect, useState } from 'react'
import {
  acceptRequest,
  completeRequest,
  declineRequest,
  getIncomingRequests,
} from '../services/requests'
import type {
  RequestStatus,
  ServiceRequest,
} from '../types/requests'

const statusStyles: Record<RequestStatus, string> = {
  PENDING: 'bg-yellow-100 text-yellow-800',
  ACCEPTED: 'bg-blue-100 text-blue-800',
  DECLINED: 'bg-red-100 text-red-800',
  COMPLETED: 'bg-green-100 text-green-800',
  CANCELLED: 'bg-gray-100 text-gray-700',
}

function formatDate(value: string): string {
  const date = new Date(value)

  if (Number.isNaN(date.getTime())) {
    return value
  }

  return date.toLocaleDateString()
}

function IncomingRequestsPage() {
  const [requests, setRequests] = useState<ServiceRequest[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [updatingId, setUpdatingId] = useState<number | null>(null)

  useEffect(() => {
    async function loadRequests() {
      try {
        setLoading(true)
        setError('')
        const data = await getIncomingRequests()
        setRequests(data)
      } catch {
        setError('We could not load incoming requests. Please try again.')
      } finally {
        setLoading(false)
      }
    }

    void loadRequests()
  }, [])

  async function handleAction(
    requestId: number,
    action: 'accept' | 'decline' | 'complete',
  ) {
    try {
      setUpdatingId(requestId)
      setError('')

      let updatedRequest: ServiceRequest

      if (action === 'accept') {
        updatedRequest = await acceptRequest(requestId)
      } else if (action === 'decline') {
        updatedRequest = await declineRequest(requestId)
      } else {
        updatedRequest = await completeRequest(requestId)
      }

      setRequests((currentRequests) =>
        currentRequests.map((request) =>
          request.id === requestId ? updatedRequest : request,
        ),
      )
    } catch {
      setError('We could not update this request. Please try again.')
    } finally {
      setUpdatingId(null)
    }
  }

  if (loading) {
    return (
      <main className="mx-auto max-w-5xl px-6 py-12">
        <p className="text-gray-600">Loading incoming requests...</p>
      </main>
    )
  }

  return (
    <main className="mx-auto max-w-5xl px-6 py-12">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">
          Incoming service requests
        </h1>
        <p className="mt-2 text-gray-600">
          Review requests from customers and manage their status.
        </p>
      </div>

      {error && (
        <div
          role="alert"
          className="mb-6 rounded-lg bg-red-50 p-4 text-red-700"
        >
          {error}
        </div>
      )}

      {requests.length === 0 ? (
        <div className="rounded-xl border border-gray-200 bg-gray-50 p-8 text-center">
          <h2 className="text-xl font-semibold text-gray-900">
            No incoming requests
          </h2>
          <p className="mt-2 text-gray-600">
            New customer requests will appear here.
          </p>
        </div>
      ) : (
        <div className="space-y-5">
          {requests.map((request) => (
            <article
              key={request.id}
              className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm"
            >
              <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                <div>
                  <h2 className="text-xl font-semibold text-gray-900">
                    {request.listing.title}
                  </h2>
                  <p className="mt-1 text-sm text-gray-600">
                    Requested by {request.customer?.name ?? 'Customer'}
                  </p>
                  <p className="mt-1 text-sm text-gray-600">
                    {request.listing.location}
                  </p>
                </div>

                <span
                  className={`w-fit rounded-full px-3 py-1 text-sm font-semibold ${statusStyles[request.status]}`}
                >
                  {request.status}
                </span>
              </div>

              <div className="mt-5 space-y-2 text-sm text-gray-700">
                <p>
                  <strong>Customer message:</strong> {request.message}
                </p>
                <p>
                  <strong>Preferred date:</strong>{' '}
                  {formatDate(request.preferredDate)}
                </p>
                <p>
                  <strong>Requested on:</strong>{' '}
                  {formatDate(request.createdAt)}
                </p>
              </div>

              {request.status === 'PENDING' && (
                <div className="mt-5 flex flex-wrap gap-3 border-t border-gray-100 pt-4">
                  <button
                    type="button"
                    onClick={() => void handleAction(request.id, 'accept')}
                    disabled={updatingId === request.id}
                    className="rounded-lg bg-green-600 px-4 py-2 font-semibold text-white hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {updatingId === request.id ? 'Updating...' : 'Accept'}
                  </button>

                  <button
                    type="button"
                    onClick={() => void handleAction(request.id, 'decline')}
                    disabled={updatingId === request.id}
                    className="rounded-lg bg-red-600 px-4 py-2 font-semibold text-white hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {updatingId === request.id ? 'Updating...' : 'Decline'}
                  </button>
                </div>
              )}

              {request.status === 'ACCEPTED' && (
                <div className="mt-5 border-t border-gray-100 pt-4">
                  <button
                    type="button"
                    onClick={() => void handleAction(request.id, 'complete')}
                    disabled={updatingId === request.id}
                    className="rounded-lg bg-blue-700 px-4 py-2 font-semibold text-white hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {updatingId === request.id
                      ? 'Updating...'
                      : 'Mark as completed'}
                  </button>
                </div>
              )}
            </article>
          ))}
        </div>
      )}
    </main>
  )
}

export default IncomingRequestsPage
