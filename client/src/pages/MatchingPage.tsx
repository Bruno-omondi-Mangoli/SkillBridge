
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { getCategories } from '../services/listings'
import { getMatches } from '../services/matching'
import type { Category } from '../types/listings'
import type { MatchingResponse } from '../types/matching'

export default function MatchingPage() {
  const [categories, setCategories] = useState<Category[]>([])
  const [categoryId, setCategoryId] = useState('')
  const [location, setLocation] = useState('')
  const [date, setDate] = useState('')

  const [results, setResults] = useState<MatchingResponse | null>(null)
  const [loadingCategories, setLoadingCategories] = useState(true)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [categoryError, setCategoryError] = useState('')

  useEffect(() => {
    let cancelled = false

    async function loadCategories() {
      try {
        const data = await getCategories()

        if (!cancelled) {
          setCategories(data)
        }
      } catch {
        if (!cancelled) {
          setCategoryError(
            'We could not load the categories. Please refresh the page and try again.',
          )
        }
      } finally {
        if (!cancelled) {
          setLoadingCategories(false)
        }
      }
    }

    void loadCategories()

    return () => {
      cancelled = true
    }
  }, [])

  async function handleSearch(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (!categoryId || !location.trim() || !date) {
      setError('Please select a category, enter a location and choose a date.')
      setResults(null)
      return
    }

    setLoading(true)
    setError('')
    setResults(null)

    try {
      const data = await getMatches({
        categoryId: Number(categoryId),
        location: location.trim(),
        date,
      })

      setResults(data)
    } catch {
      setError(
        'We could not find matching providers. Please check your details and try again.',
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="min-h-screen bg-gray-50 px-4 py-10 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <section className="mb-10">
          <p className="mb-3 text-sm font-semibold uppercase tracking-wider text-blue-600">
            Smart local skills matching
          </p>

          <h1 className="text-3xl font-bold text-gray-900 sm:text-4xl">
            Find the right local service provider
          </h1>

          <p className="mt-3 max-w-2xl text-gray-600">
            Tell us what you need, where you need it and when you need it.
            SkillBridge will rank suitable providers for you.
          </p>
        </section>

        <section className="mb-10 rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
          <h2 className="mb-5 text-xl font-bold text-gray-900">
            Find matching providers
          </h2>

          <form onSubmit={handleSearch}>
            <div className="grid gap-5 md:grid-cols-3">
              <div>
                <label
                  htmlFor="match-category"
                  className="mb-2 block text-sm font-medium text-gray-700"
                >
                  What service do you need?
                </label>

                <select
                  id="match-category"
                  value={categoryId}
                  onChange={(event) => setCategoryId(event.target.value)}
                  disabled={loadingCategories || categories.length === 0}
                  required
                  className="w-full rounded-lg border border-gray-300 bg-white px-4 py-3 text-gray-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200 disabled:bg-gray-100"
                >
                  <option value="">Select a category</option>
                  {categories.map((category) => (
                    <option key={category.id} value={category.id}>
                      {category.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="match-location"
                  className="mb-2 block text-sm font-medium text-gray-700"
                >
                  Where do you need the service?
                </label>

                <input
                  id="match-location"
                  type="text"
                  value={location}
                  onChange={(event) => setLocation(event.target.value)}
                  placeholder="e.g. Benoni"
                  required
                  className="w-full rounded-lg border border-gray-300 px-4 py-3 text-gray-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
                />
              </div>

              <div>
                <label
                  htmlFor="match-date"
                  className="mb-2 block text-sm font-medium text-gray-700"
                >
                  When do you need the service?
                </label>

                <input
                  id="match-date"
                  type="date"
                  value={date}
                  onChange={(event) => setDate(event.target.value)}
                  required
                  className="w-full rounded-lg border border-gray-300 px-4 py-3 text-gray-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
                />
              </div>
            </div>

            {categoryError && (
              <p role="alert" className="mt-4 text-sm text-red-700">
                {categoryError}
              </p>
            )}

            <div className="mt-6 flex justify-end">
              <button
                type="submit"
                disabled={loading || loadingCategories || categories.length === 0}
                className="rounded-lg bg-blue-600 px-6 py-3 font-semibold text-white hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {loading ? 'Finding providers...' : 'Find providers'}
              </button>
            </div>
          </form>
        </section>

        <section aria-label="Matching providers">
          {loading && (
            <div role="status" className="rounded-xl bg-white p-10 text-center text-gray-600">
              Finding the best local providers for you...
            </div>
          )}

          {!loading && error && (
            <div
              role="alert"
              className="rounded-xl border border-red-200 bg-red-50 p-6 text-center"
            >
              <p className="font-medium text-red-700">{error}</p>
            </div>
          )}

          {!loading && results && results.total === 0 && (
            <div className="rounded-xl bg-white p-10 text-center">
              <h2 className="text-xl font-bold text-gray-900">
                No matching providers found
              </h2>
              <p className="mt-2 text-gray-600">
                Try another category or location to find available providers.
              </p>
            </div>
          )}

          {!loading && results && results.total > 0 && (
            <>
              <div className="mb-6">
                <h2 className="text-2xl font-bold text-gray-900">
                  Your matching providers
                </h2>
                <p className="mt-2 text-gray-600">
                  {results.total} {results.total === 1 ? 'provider' : 'providers'} found
                  for {results.category.name} in {results.requestedLocation}.
                </p>
                <p className="mt-1 text-sm text-gray-500">
                  Results are ranked by the matching score calculated by SkillBridge.
                </p>
              </div>

              <div className="grid gap-6 lg:grid-cols-2">
                {results.data.map((match, index) => (
                  <article
                    key={match.provider.id}
                    className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm"
                  >
                    <div className="mb-5 flex flex-wrap items-start justify-between gap-4">
                      <div>
                        <span className="mb-2 inline-block rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
                          Rank #{index + 1}
                        </span>
                        <h3 className="text-xl font-bold text-gray-900">
                          {match.provider.name}
                        </h3>
                        <p className="mt-1 text-sm text-gray-500">
                          {match.provider.profile.location}
                        </p>
                      </div>

                      <div className="rounded-lg bg-blue-50 px-4 py-3 text-center">
                        <p className="text-2xl font-bold text-blue-700">
                          {match.score}/100
                        </p>
                        <p className="text-xs font-medium text-blue-700">
                          Match score
                        </p>
                      </div>
                    </div>

                    <p className="mb-5 text-sm leading-6 text-gray-600">
                      {match.provider.profile.bio ||
                        'This provider has not added a biography yet.'}
                    </p>

                    <div className="mb-5">
                      <h4 className="mb-2 font-semibold text-gray-900">
                        Matching score breakdown
                      </h4>

                      <div className="grid grid-cols-2 gap-3 text-sm">
                        <div className="rounded-lg bg-gray-50 p-3">
                          <p className="text-gray-500">Service match</p>
                          <p className="mt-1 font-bold text-gray-900">
                            {match.scoreBreakdown.service}/40
                          </p>
                        </div>

                        <div className="rounded-lg bg-gray-50 p-3">
                          <p className="text-gray-500">Location match</p>
                          <p className="mt-1 font-bold text-gray-900">
                            {match.scoreBreakdown.location}/30
                          </p>
                        </div>

                        <div className="rounded-lg bg-gray-50 p-3">
                          <p className="text-gray-500">Availability</p>
                          <p className="mt-1 font-bold text-gray-900">
                            {match.scoreBreakdown.availability}/15
                          </p>
                        </div>

                        <div className="rounded-lg bg-gray-50 p-3">
                          <p className="text-gray-500">Customer rating</p>
                          <p className="mt-1 font-bold text-gray-900">
                            {match.scoreBreakdown.rating}/15
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="mb-5">
                      <h4 className="mb-2 font-semibold text-gray-900">
                        Skills
                      </h4>

                      {match.provider.profile.skills.length === 0 ? (
                        <p className="text-sm text-gray-500">
                          No skills listed.
                        </p>
                      ) : (
                        <div className="flex flex-wrap gap-2">
                          {match.provider.profile.skills.map((skill) => (
                            <span
                              key={skill.id}
                              className="rounded-full bg-gray-100 px-3 py-1 text-sm text-gray-700"
                            >
                              {skill.name}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="mb-5">
                      <h4 className="mb-2 font-semibold text-gray-900">
                        Customer rating
                      </h4>
                      <p className="text-sm text-gray-700">
                        {match.provider.profile.averageRating.toFixed(1)} / 5
                        {' '}({match.provider.profile.reviewCount} reviews)
                      </p>
                    </div>

                    {match.listings.length > 0 && (
                      <div className="mb-5">
                        <h4 className="mb-2 font-semibold text-gray-900">
                          Available services
                        </h4>
                        <ul className="space-y-2">
                          {match.listings.map((listing) => (
                            <li key={listing.id}>
                              <Link
                                to={`/listings/${listing.id}`}
                                className="text-sm font-medium text-blue-700 hover:underline"
                              >
                                {listing.title}
                              </Link>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                    <Link
                      to={`/providers/${match.provider.id}`}
                      className="inline-flex w-full items-center justify-center rounded-lg bg-blue-600 px-4 py-3 text-sm font-semibold text-white hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
                    >
                      View provider profile
                    </Link>
                  </article>
                ))}
              </div>
            </>
          )}
        </section>
      </div>
    </main>
  )
}
