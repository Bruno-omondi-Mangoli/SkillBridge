
import { useEffect, useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  createListing,
  getCategories,
} from '../services/listings'
import type { Category } from '../types/listings'

function CreateListingPage() {
  const navigate = useNavigate()

  const [categories, setCategories] = useState<Category[]>([])
  const [categoryId, setCategoryId] = useState('')
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [price, setPrice] = useState('')
  const [priceUnit, setPriceUnit] = useState('')
  const [location, setLocation] = useState('')

  const [loadingCategories, setLoadingCategories] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    async function loadCategories() {
      try {
        const result = await getCategories()
        setCategories(result)
      } catch {
        setError('Unable to load service categories. Please refresh the page.')
      } finally {
        setLoadingCategories(false)
      }
    }

    loadCategories()
  }, [])

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')

    if (!categoryId) {
      setError('Please select a service category.')
      return
    }

    const numericPrice = price.trim() === '' ? undefined : Number(price)

    if (
      numericPrice !== undefined &&
      (!Number.isFinite(numericPrice) || numericPrice < 0)
    ) {
      setError('Please enter a valid price of zero or more.')
      return
    }

    setSubmitting(true)

    try {
      const createdListing = await createListing({
        categoryId: Number(categoryId),
        title: title.trim(),
        description: description.trim(),
        ...(numericPrice !== undefined ? { price: numericPrice } : {}),
        ...(priceUnit.trim() ? { priceUnit: priceUnit.trim() } : {}),
        location: location.trim(),
      })

      navigate(`/listings/${createdListing.id}`)
    } catch {
      setError(
        'We could not publish your service. Please check your information and try again.',
      )
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <main className="min-h-screen bg-gray-50 px-6 py-12">
      <div className="mx-auto max-w-2xl">
        <Link
          to="/"
          className="mb-6 inline-block font-medium text-blue-700 hover:text-blue-900"
        >
          &larr; Back to home
        </Link>

        <div className="rounded-2xl bg-white p-8 shadow-sm">
          <h1 className="mb-2 text-3xl font-bold text-gray-900">
            Create a Service
          </h1>

          <p className="mb-8 text-gray-600">
            Tell customers about the service you offer and help them find you.
          </p>

          {error && (
            <div
              role="alert"
              className="mb-6 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700"
            >
              {error}
            </div>
          )}

          {loadingCategories ? (
            <p className="py-8 text-center text-gray-600">
              Loading categories...
            </p>
          ) : categories.length === 0 ? (
            <div className="rounded-lg bg-yellow-50 p-4 text-yellow-800">
              No service categories are available. Please contact the
              administrator.
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label
                  htmlFor="category"
                  className="mb-2 block font-semibold text-gray-700"
                >
                  Service category *
                </label>

                <select
                  id="category"
                  value={categoryId}
                  onChange={(event) => setCategoryId(event.target.value)}
                  required
                  className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
                >
                  <option value="">Choose a category</option>
                  {categories.map((category) => (
                    <option key={category.id} value={category.id}>
                      {category.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="title"
                  className="mb-2 block font-semibold text-gray-700"
                >
                  Service title *
                </label>

                <input
                  id="title"
                  type="text"
                  value={title}
                  onChange={(event) => setTitle(event.target.value)}
                  minLength={3}
                  maxLength={120}
                  required
                  placeholder="Example: Professional home painting"
                  className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
                />
              </div>

              <div>
                <label
                  htmlFor="description"
                  className="mb-2 block font-semibold text-gray-700"
                >
                  Service description *
                </label>

                <textarea
                  id="description"
                  value={description}
                  onChange={(event) => setDescription(event.target.value)}
                  minLength={10}
                  maxLength={2000}
                  required
                  rows={5}
                  placeholder="Describe what you offer, your experience and what customers can expect."
                  className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
                />
              </div>

              <div className="grid gap-6 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="price"
                    className="mb-2 block font-semibold text-gray-700"
                  >
                    Price (optional)
                  </label>

                  <input
                    id="price"
                    type="number"
                    min="0"
                    step="0.01"
                    value={price}
                    onChange={(event) => setPrice(event.target.value)}
                    placeholder="Example: 1500"
                    className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
                  />
                </div>

                <div>
                  <label
                    htmlFor="priceUnit"
                    className="mb-2 block font-semibold text-gray-700"
                  >
                    Price unit (optional)
                  </label>

                  <input
                    id="priceUnit"
                    type="text"
                    maxLength={40}
                    value={priceUnit}
                    onChange={(event) => setPriceUnit(event.target.value)}
                    placeholder="Example: per hour"
                    className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="location"
                  className="mb-2 block font-semibold text-gray-700"
                >
                  Service location *
                </label>

                <input
                  id="location"
                  type="text"
                  value={location}
                  onChange={(event) => setLocation(event.target.value)}
                  minLength={2}
                  maxLength={120}
                  required
                  placeholder="Example: Nakuru"
                  className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full rounded-lg bg-blue-700 px-6 py-3 font-semibold text-white hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {submitting ? 'Publishing service...' : 'Publish Service'}
              </button>
            </form>
          )}
        </div>
      </div>
    </main>
  )
}

export default CreateListingPage
