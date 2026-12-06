
import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useAuth } from '../context/useAuth'
import { createRequest } from '../services/requests'
import { getListingById } from '../services/listings'
import type { ServiceListing } from '../types/listings'

const today = new Date().toISOString().split('T')[0]

function ListingDetailPage() {
  const { id } = useParams<{ id: string }>()
  const { user, isAuthenticated } = useAuth()

  const [listing, setListing] = useState<ServiceListing | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [message, setMessage] = useState('')
  const [preferredDate, setPreferredDate] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [requestError, setRequestError] = useState('')
  const [requestSuccess, setRequestSuccess] = useState('')

  useEffect(() => {
    let isActive = true

    async function loadListing() {
      const listingId = Number(id)

      if (!id || !Number.isInteger(listingId) || listingId <= 0) {
        setError('The listing ID is invalid.')
        setLoading(false)
        return
      }

      try {
        setLoading(true)
        setError('')

        const result = await getListingById(listingId)

        if (isActive) {
          setListing(result)
        }
      } catch {
        if (isActive) {
          setError(
            'We could not load this listing. It may have been removed or the server may be unavailable.',
          )
        }
      } finally {
        if (isActive) {
          setLoading(false)
        }
      }
    }

    void loadListing()

    return () => {
      isActive = false
    }
  }, [id])

  async function handleRequestSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (!listing) return

    try {
      setSubmitting(true)
      setRequestError('')
      setRequestSuccess('')

      await createRequest({
        listingId: listing.id,
        message: message.trim(),
        preferredDate,
      })

      setMessage('')
      setPreferredDate('')
      setRequestSuccess(
        'Your service request has been sent successfully. You can view it in My Requests.',
      )
    } catch {
      setRequestError(
        'We could not send your request. Please check your details and try again.',
      )
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) {
    return (
      <main className="mx-auto max-w-5xl px-4 py-12">
        <p className="text-gray-600" role="status">
          Loading listing...
        </p>
      </main>
    )
  }

  if (error || !listing) {
    return (
      <main className="mx-auto max-w-5xl px-4 py-12">
        <div className="rounded-lg border border-red-200 bg-red-50 p-6">
          <h1 className="text-xl font-semibold text-red-800">
            Listing unavailable
          </h1>
          <p className="mt-2 text-red-700">
            {error || 'This listing could not be found.'}
          </p>
          <Link
            to="/"
            className="mt-4 inline-block font-medium text-blue-700 hover:underline"
          >
            Back to listings
          </Link>
        </div>
      </main>
    )
  }

  const formattedPrice =
    listing.price === null
      ? 'Price not specified'
      : `${listing.priceUnit ? `${listing.price} / ${listing.priceUnit}` : listing.price}`


  return (
    <main className="mx-auto max-w-5xl px-4 py-10">
      <Link
        to="/"
        className="text-sm font-medium text-blue-700 hover:underline"
      >
        ← Back to listings
      </Link>

      <article className="mt-6 overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
        <div className="p-6 sm:p-8">
          <p className="text-sm font-medium text-blue-700">
            {listing.category.name}
          </p>

          <h1 className="mt-2 text-3xl font-bold text-gray-900">
            {listing.title}
          </h1>

          <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-sm text-gray-600">
            <p>Location: {listing.location}</p>
            <p>Provider: {listing.provider.name}</p>
          </div>

          <div className="mt-8 border-t border-gray-200 pt-6">
            <h2 className="text-lg font-semibold text-gray-900">
              About this service
            </h2>
            <p className="mt-3 whitespace-pre-wrap leading-7 text-gray-700">
              {listing.description}
            </p>
          </div>

          <div className="mt-8 rounded-lg bg-gray-50 p-5">
            <p className="text-sm text-gray-500">Price</p>
            <p className="mt-1 text-2xl font-bold text-gray-900">
              {formattedPrice}
            </p>
          </div>

          <p className="mt-6 text-sm text-gray-500">
            Listed on{' '}
            {new Date(listing.createdAt).toLocaleDateString()}
          </p>
        </div>
      </article>

      <section className="mt-8 rounded-xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">
        <h2 className="text-2xl font-bold text-gray-900">
          Send a Service Request
        </h2>

        <p className="mt-2 text-sm text-gray-600">
          Contact the provider to request this service.
        </p>

        {!isAuthenticated && (
          <div className="mt-5 rounded-lg bg-blue-50 p-4">
            <p className="text-gray-700">
              Please log in as a customer to request this service.
            </p>
            <Link
              to="/login"
              className="mt-3 inline-block rounded-lg bg-blue-700 px-5 py-2 font-semibold text-white hover:bg-blue-800"
            >
              Log in
            </Link>
          </div>
        )}

        {isAuthenticated && user?.role === 'CUSTOMER' && (
          <form onSubmit={handleRequestSubmit} className="mt-6 space-y-5">
            <div>
              <label
                htmlFor="request-message"
                className="mb-2 block text-sm font-medium text-gray-700"
              >
                Message to provider
              </label>
              <textarea
                id="request-message"
                value={message}
                onChange={(event) => setMessage(event.target.value)}
                required
                maxLength={2000}
                rows={5}
                placeholder="Describe what service you need..."
                className="w-full rounded-lg border border-gray-300 px-4 py-3 text-gray-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-100"
              />
              <p className="mt-1 text-right text-xs text-gray-500">
                {message.length}/2000 characters
              </p>
            </div>

            <div>
              <label
                htmlFor="preferred-date"
                className="mb-2 block text-sm font-medium text-gray-700"
              >
                Preferred service date
              </label>
              <input
                id="preferred-date"
                type="date"
                value={preferredDate}
                onChange={(event) => setPreferredDate(event.target.value)}
                min={today}
                required
                className="w-full rounded-lg border border-gray-300 px-4 py-3 text-gray-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-100"
              />
            </div>

            {requestError && (
              <p
                role="alert"
                className="rounded-lg bg-red-50 p-3 text-sm text-red-700"
              >
                {requestError}
              </p>
            )}

            {requestSuccess && (
              <p
                role="status"
                className="rounded-lg bg-green-50 p-3 text-sm text-green-700"
              >
                {requestSuccess}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting || !message.trim() || !preferredDate}
              className="rounded-lg bg-blue-700 px-6 py-3 font-semibold text-white hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {submitting ? 'Sending request...' : 'Send Request'}
            </button>
          </form>
        )}

        {isAuthenticated && user?.role === 'PROVIDER' && (
          <p className="mt-5 rounded-lg bg-gray-50 p-4 text-gray-700">
            You are logged in as a provider. Customer accounts are required to
            send service requests.
          </p>
        )}

        {isAuthenticated && user?.role === 'ADMIN' && (
          <p className="mt-5 rounded-lg bg-gray-50 p-4 text-gray-700">
            Administrators cannot send customer service requests.
          </p>
        )}
      </section>
    </main>
  )
}

export default ListingDetailPage
