import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { getListingById } from '../services/listings'
import type { ServiceListing } from '../types/listings'

function ListingDetailPage() {
  const { id } = useParams<{ id: string }>()

  const [listing, setListing] = useState<ServiceListing | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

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
    </main>
  )
}

export default ListingDetailPage
