
import { useEffect, useState } from 'react'
import {
  cancelRequest,
  getMyRequests,
} from '../services/requests'
import { createReview } from '../services/reviews'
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

interface ReviewFormProps {
  requestId: number
  onSubmitted: () => void
}

function ReviewForm({ requestId, onSubmitted }: ReviewFormProps) {
  const [rating, setRating] = useState('5')
  const [comment, setComment] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [submitted, setSubmitted] = useState(false)

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()

    try {
      setSubmitting(true)
      setError('')

      await createReview(requestId, {
        rating: Number(rating),
        ...(comment.trim() ? { comment: comment.trim() } : {}),
      })

      setSubmitted(true)
      onSubmitted()
    } catch {
      setError(
        'We could not submit your review. It may already have been submitted. Please refresh your requests and try again.',
      )
    } finally {
      setSubmitting(false)
    }
  }

  if (submitted) {
    return (
      <p className="mt-4 rounded-lg bg-green-50 p-3 text-sm font-medium text-green-800">
        Thank you. Your review has been submitted.
      </p>
    )
  }

  return (
    <form onSubmit={handleSubmit} className="mt-5 border-t border-gray-100 pt-4">
      <h3 className="mb-3 font-semibold text-gray-900">
        Review this completed service
      </h3>

      {error && (
        <p role="alert" className="mb-3 rounded-lg bg-red-50 p-3 text-sm text-red-700">
          {error}
        </p>
      )}

      <label
        htmlFor={`rating-${requestId}`}
        className="mb-1 block text-sm font-medium text-gray-700"
      >
        Rating
      </label>
      <select
        id={`rating-${requestId}`}
        value={rating}
        onChange={(event) => setRating(event.target.value)}
        className="mb-4 block w-full rounded-lg border border-gray-300 px-3 py-2 sm:w-48"
        required
      >
        <option value="5">5 - Excellent</option>
        <option value="4">4 - Very good</option>
        <option value="3">3 - Good</option>
        <option value="2">2 - Fair</option>
        <option value="1">1 - Poor</option>
      </select>

      <label
        htmlFor={`comment-${requestId}`}
        className="mb-1 block text-sm font-medium text-gray-700"
      >
        Comment (optional)
      </label>
      <textarea
        id={`comment-${requestId}`}
        value={comment}
        onChange={(event) => setComment(event.target.value)}
        maxLength={1000}
        rows={3}
        placeholder="Tell others about your experience..."
        className="mb-3 block w-full rounded-lg border border-gray-300 px-3 py-2"
      />
      <p className="mb-3 text-right text-xs text-gray-500">
        {comment.length}/1000 characters
      </p>

      <button
        type="submit"
        disabled={submitting}
        className="rounded-lg bg-blue-700 px-4 py-2 font-semibold text-white hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {submitting ? 'Submitting...' : 'Submit review'}
      </button>
    </form>
  )
}

function MyRequestsPage() {
  const [requests, setRequests] = useState<ServiceRequest[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [cancelingId, setCancelingId] = useState<number | null>(null)
  const [reviewedRequestIds, setReviewedRequestIds] = useState<number[]>([])

  useEffect(() => {
    async function loadRequests() {
      try {
        setLoading(true)
        setError('')
        const data = await getMyRequests()
        setRequests(data)
      } catch {
        setError('We could not load your requests. Please try again.')
      } finally {
        setLoading(false)
      }
    }

    void loadRequests()
  }, [])

  async function handleCancel(requestId: number) {
    const confirmed = window.confirm(
      'Are you sure you want to cancel this service request?',
    )

    if (!confirmed) return

    try {
      setCancelingId(requestId)
      setError('')
      const updatedRequest = await cancelRequest(requestId)

      setRequests((currentRequests) =>
        currentRequests.map((request) =>
          request.id === requestId ? updatedRequest : request,
        ),
      )
    } catch {
      setError('We could not cancel this request. Please try again.')
    } finally {
      setCancelingId(null)
    }
  }

  function handleReviewSubmitted(requestId: number) {
    setReviewedRequestIds((currentIds) => [...currentIds, requestId])
  }

  if (loading) {
    return (
      <main className="mx-auto max-w-5xl px-6 py-12">
        <p className="text-gray-600">Loading your requests...</p>
      </main>
    )
  }

  return (
    <main className="mx-auto max-w-5xl px-6 py-12">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">
          My service requests
        </h1>
        <p className="mt-2 text-gray-600">
          View and manage the services you have requested.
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
            No requests yet
          </h2>
          <p className="mt-2 text-gray-600">
            When you request a service, it will appear here.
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
                <p><strong>Your message:</strong> {request.message}</p>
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
                <div className="mt-5 border-t border-gray-100 pt-4">
                  <button
                    type="button"
                    onClick={() => void handleCancel(request.id)}
                    disabled={cancelingId === request.id}
                    className="rounded-lg bg-red-600 px-4 py-2 font-semibold text-white hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {cancelingId === request.id
                      ? 'Cancelling...'
                      : 'Cancel request'}
                  </button>
                </div>
              )}

              {request.status === 'COMPLETED' && (
                reviewedRequestIds.includes(request.id) ? (
                  <p className="mt-4 rounded-lg bg-green-50 p-3 text-sm font-medium text-green-800">
                    Review submitted.
                  </p>
                ) : (
                  <ReviewForm
                    requestId={request.id}
                    onSubmitted={() => handleReviewSubmitted(request.id)}
                  />
                )
              )}
            </article>
          ))}
        </div>
      )}
    </main>
  )
}

export default MyRequestsPage
