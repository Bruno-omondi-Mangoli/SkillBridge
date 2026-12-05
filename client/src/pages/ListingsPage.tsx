
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { getCategories, getListings } from '../services/listings'
import type {
  Category,
  ListingsMeta,
  ServiceListing,
} from '../types/listings'

export default function ListingsPage() {
  const [listings, setListings] = useState<ServiceListing[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [meta, setMeta] = useState<ListingsMeta | null>(null)

  const [search, setSearch] = useState('')
  const [location, setLocation] = useState('')
  const [categoryId, setCategoryId] = useState('')

  const [page, setPage] = useState(1)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [retryCount, setRetryCount] = useState(0)

  useEffect(() => {
    let cancelled = false

    async function loadCategories() {
      try {
        const result = await getCategories()

        if (!cancelled) {
          setCategories(result)
        }
      } catch {
        if (!cancelled) {
          setCategories([])
        }
      }
    }

    void loadCategories()

    return () => {
      cancelled = true
    }
  }, [])

  useEffect(() => {
    let cancelled = false

    const timeoutId = window.setTimeout(async () => {
      setLoading(true)
      setError('')

      try {
        const result = await getListings({
          search: search.trim() || undefined,
          location: location.trim() || undefined,
          categoryId: categoryId ? Number(categoryId) : undefined,
          page,
          limit: 9,
        })

        if (!cancelled) {
          setListings(result.data)
          setMeta(result.meta)
        }
      } catch {
        if (!cancelled) {
          setError(
            'We could not load the listings. Please check your connection and try again.',
          )
          setListings([])
          setMeta(null)
        }
      } finally {
        if (!cancelled) {
          setLoading(false)
        }
      }
    }, 350)

    return () => {
      cancelled = true
      window.clearTimeout(timeoutId)
    }
  }, [search, location, categoryId, page, retryCount])

  function resetFilters() {
    setSearch('')
    setLocation('')
    setCategoryId('')
    setPage(1)
  }

  return (
    <main className="min-h-screen bg-gray-50 px-4 py-10 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <section className="mb-10">
          <p className="mb-3 text-sm font-semibold uppercase tracking-wider text-blue-600">
            Discover local talent
          </p>

          <h1 className="text-3xl font-bold text-gray-900 sm:text-4xl">
            Find skills and services near you
          </h1>

          <p className="mt-3 max-w-2xl text-gray-600">
            Connect with talented people in your community and find the help
            you need.
          </p>
        </section>

        <section
          aria-label="Search and filter listings"
          className="mb-10 rounded-xl border border-gray-200 bg-white p-5 shadow-sm"
        >
          <div className="grid gap-4 md:grid-cols-3">
            <div>
              <label
                htmlFor="listing-search"
                className="mb-2 block text-sm font-medium text-gray-700"
              >
                Search skills or services
              </label>
              <input
                id="listing-search"
                type="search"
                value={search}
                onChange={(event) => {
                  setSearch(event.target.value)
                  setPage(1)
                }}
                placeholder="e.g. Graphic design"
                className="w-full rounded-lg border border-gray-300 px-4 py-3 text-gray-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
              />
            </div>

            <div>
              <label
                htmlFor="listing-location"
                className="mb-2 block text-sm font-medium text-gray-700"
              >
                Location
              </label>
              <input
                id="listing-location"
                type="text"
                value={location}
                onChange={(event) => {
                  setLocation(event.target.value)
                  setPage(1)
                }}
                placeholder="e.g. Benoni"
                className="w-full rounded-lg border border-gray-300 px-4 py-3 text-gray-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
              />
            </div>

            <div>
              <label
                htmlFor="listing-category"
                className="mb-2 block text-sm font-medium text-gray-700"
              >
                Category
              </label>
              <select
                id="listing-category"
                value={categoryId}
                onChange={(event) => {
                  setCategoryId(event.target.value)
                  setPage(1)
                }}
                className="w-full rounded-lg border border-gray-300 bg-white px-4 py-3 text-gray-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
              >
                <option value="">All categories</option>
                {categories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="mt-4 flex justify-end">
            <button
              type="button"
              onClick={resetFilters}
              className="text-sm font-medium text-blue-600 hover:text-blue-800"
            >
              Clear filters
            </button>
          </div>
        </section>

        <section aria-label="Available service listings">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-xl font-bold text-gray-900">
              Available services
            </h2>

            {meta && (
              <p className="text-sm text-gray-500">
                {meta.total} {meta.total === 1 ? 'listing' : 'listings'} found
              </p>
            )}
          </div>

          {loading ? (
            <div
              role="status"
              className="rounded-xl bg-white p-10 text-center text-gray-600"
            >
              Loading listings...
            </div>
          ) : error ? (
            <div className="rounded-xl border border-red-200 bg-red-50 p-8 text-center">
              <p className="font-medium text-red-700">{error}</p>
              <button
                type="button"
                onClick={() => setRetryCount((count) => count + 1)}
                className="mt-4 rounded-lg bg-red-600 px-5 py-2 text-sm font-semibold text-white hover:bg-red-700"
              >
                Try again
              </button>
            </div>
          ) : listings.length === 0 ? (
            <div className="rounded-xl bg-white p-10 text-center">
              <h3 className="text-lg font-semibold text-gray-900">
                No listings found
              </h3>
              <p className="mt-2 text-gray-600">
                Try another search term or clear your filters.
              </p>
              <button
                type="button"
                onClick={resetFilters}
                className="mt-4 font-semibold text-blue-600 hover:text-blue-800"
              >
                Clear filters
              </button>
            </div>
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {listings.map((listing) => (
                <article
                  key={listing.id}
                  className="flex flex-col rounded-xl border border-gray-200 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
                >
                  <div className="mb-4 flex items-center justify-between gap-3">
                    <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
                      {listing.category.name}
                    </span>
                    <span className="text-sm text-gray-500">
                      {listing.location}
                    </span>
                  </div>

                  <h3 className="text-lg font-bold text-gray-900">
                    {listing.title}
                  </h3>

                  <p className="mt-2 flex-1 text-sm leading-6 text-gray-600">
                    {listing.description}
                  </p>

                  <div className="mt-5 border-t border-gray-100 pt-4">
                    <p className="text-sm text-gray-500">
                      Offered by{' '}
                      <span className="font-medium text-gray-800">
                        {listing.provider.name}
                      </span>
                    </p>

                    <p className="mt-2 font-bold text-gray-900">
                      {listing.price === null
                        ? 'Price on request'
                        : `R${listing.price.toFixed(2)}${listing.priceUnit ? ` / ${listing.priceUnit}` : ''}`}
                    </p>

                    <Link
                      to={`/listings/${listing.id}`}
                      className="mt-4 inline-flex w-full items-center justify-center rounded-lg bg-blue-600 px-4 py-3 text-sm font-semibold text-white hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
                    >
                      View details
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          )}

          {!loading && !error && meta && meta.totalPages > 1 && (
            <nav
              aria-label="Listings pages"
              className="mt-8 flex items-center justify-center gap-4"
            >
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => setPage((current) => current - 1)}
                className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Previous
              </button>

              <span className="text-sm text-gray-600">
                Page {meta.page} of {meta.totalPages}
              </span>

              <button
                type="button"
                disabled={page >= meta.totalPages}
                onClick={() => setPage((current) => current + 1)}
                className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Next
              </button>
            </nav>
          )}
        </section>
      </div>
    </main>
  )
}
