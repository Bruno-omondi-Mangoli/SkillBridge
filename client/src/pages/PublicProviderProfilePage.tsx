import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { getPublicProviderProfile } from '../services/providers'
import type { ProviderProfile } from '../types/providers'

function PublicProviderProfilePage() {
  const { id } = useParams<{ id: string }>()

  const [profile, setProfile] = useState<ProviderProfile | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    async function loadProfile() {
      if (!id || !Number.isInteger(Number(id)) || Number(id) <= 0) {
        setError('Invalid provider profile address.')
        setLoading(false)
        return
      }

      try {
        const data = await getPublicProviderProfile(Number(id))
        setProfile(data)
      } catch {
        setError('We could not find this provider profile.')
      } finally {
        setLoading(false)
      }
    }

    loadProfile()
  }, [id])

  if (loading) {
    return (
      <main className="mx-auto max-w-4xl px-6 py-16">
        <p className="text-center text-gray-600">
          Loading provider profile...
        </p>
      </main>
    )
  }

  if (error || !profile) {
    return (
      <main className="mx-auto max-w-4xl px-6 py-16 text-center">
        <h1 className="mb-3 text-2xl font-bold text-gray-900">
          Provider profile unavailable
        </h1>
        <p className="mb-6 text-gray-600">
          {error || 'This provider profile could not be found.'}
        </p>
        <Link to="/" className="font-semibold text-blue-700 hover:underline">
          Return to listings
        </Link>
      </main>
    )
  }

  return (
    <main className="mx-auto max-w-4xl px-6 py-10">
      <Link
        to="/"
        className="mb-8 inline-block font-semibold text-blue-700 hover:underline"
      >
        &larr; Back to listings
      </Link>

      <section className="rounded-xl border border-gray-200 bg-white p-8 shadow-sm">
        <h1 className="mb-2 text-3xl font-bold text-gray-900">
          {profile.user?.name || 'Service Provider'}
        </h1>

        <p className="mb-6 text-gray-600">{profile.location}</p>

        <div className="mb-8">
          <h2 className="mb-3 text-xl font-semibold text-gray-900">About</h2>
          <p className="whitespace-pre-line leading-7 text-gray-700">
            {profile.bio || 'This provider has not added a biography yet.'}
          </p>
        </div>

        <div className="mb-8">
          <h2 className="mb-3 text-xl font-semibold text-gray-900">
            Skills and experience
          </h2>

          {profile.skills.length === 0 ? (
            <p className="text-gray-600">No skills have been added yet.</p>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2">
              {profile.skills.map((item) => (
                <div
                  key={item.skillId}
                  className="rounded-lg bg-gray-50 p-4"
                >
                  <h3 className="font-semibold text-gray-900">
                    {item.skill.name}
                  </h3>
                  {item.skill.category && (
                    <p className="text-sm text-gray-500">
                      {item.skill.category.name}
                    </p>
                  )}
                  <p className="mt-2 text-sm text-gray-700">
                    {item.yearsExperience}{' '}
                    {item.yearsExperience === 1 ? 'year' : 'years'} of
                    experience
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="mb-8">
          <h2 className="mb-3 text-xl font-semibold text-gray-900">
            Service areas
          </h2>

          {profile.serviceAreas.length === 0 ? (
            <p className="text-gray-600">No service areas have been added.</p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {profile.serviceAreas.map((area) => (
                <span
                  key={area}
                  className="rounded-full bg-blue-50 px-3 py-1 text-sm text-blue-800"
                >
                  {area}
                </span>
              ))}
            </div>
          )}
        </div>

        <div className="mb-8">
          <h2 className="mb-3 text-xl font-semibold text-gray-900">
            Portfolio
          </h2>

          {profile.portfolioUrls.length === 0 ? (
            <p className="text-gray-600">No portfolio links have been added.</p>
          ) : (
            <ul className="space-y-2">
              {profile.portfolioUrls.map((url) => (
                <li key={url}>
                  <a
                    href={url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="break-all text-blue-700 hover:underline"
                  >
                    {url}
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="border-t border-gray-200 pt-6">
          <h2 className="mb-2 text-xl font-semibold text-gray-900">
            Customer rating
          </h2>
          <p className="text-gray-700">
            {profile.averageRating.toFixed(1)} / 5 ({profile.reviewCount} reviews)
          </p>
        </div>
      </section>
    </main>
  )
}

export default PublicProviderProfilePage
