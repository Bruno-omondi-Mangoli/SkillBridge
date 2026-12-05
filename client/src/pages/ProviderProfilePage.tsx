import { useEffect, useState } from 'react'
import {
  createProviderProfile,
  getMyProviderProfile,
  updateProviderProfile,
} from '../services/providers'
import { getCategories } from '../services/listings'
import type { Category } from '../types/listings'
import type { ProviderProfile } from '../types/providers'

interface SkillSelection {
  skillId: number
  yearsExperience: number
}

function ProviderProfilePage() {
  const [categories, setCategories] = useState<Category[]>([])
  const [profile, setProfile] = useState<ProviderProfile | null>(null)
  const [bio, setBio] = useState('')
  const [location, setLocation] = useState('')
  const [serviceAreas, setServiceAreas] = useState('')
  const [portfolioUrls, setPortfolioUrls] = useState('')
  const [selectedSkills, setSelectedSkills] = useState<SkillSelection[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  useEffect(() => {
    let cancelled = false

    async function loadPage() {
      try {
        const [availableCategories, existingProfile] = await Promise.all([
          getCategories(),
          getMyProviderProfile(),
        ])

        if (cancelled) return

        setCategories(availableCategories)
        setProfile(existingProfile)

        if (existingProfile) {
          setBio(existingProfile.bio)
          setLocation(existingProfile.location)
          setServiceAreas(existingProfile.serviceAreas.join(', '))
          setPortfolioUrls(existingProfile.portfolioUrls.join(', '))
          setSelectedSkills(
            existingProfile.skills.map((item) => ({
              skillId: item.skillId,
              yearsExperience: item.yearsExperience,
            })),
          )
        }
      } catch {
        if (!cancelled) {
          setError('Unable to load your profile or available skills. Please try again.')
        }
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    loadPage()

    return () => {
      cancelled = true
    }
  }, [])

  function toggleSkill(skillId: number, checked: boolean) {
    setSelectedSkills((current) => {
      if (!checked) {
        return current.filter((item) => item.skillId !== skillId)
      }

      return [...current, { skillId, yearsExperience: 0 }]
    })
  }

  function updateExperience(skillId: number, yearsExperience: number) {
    setSelectedSkills((current) =>
      current.map((item) =>
        item.skillId === skillId ? { ...item, yearsExperience } : item,
      ),
    )
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    setSuccess('')
    setSaving(true)

    const data = {
      bio: bio.trim(),
      location: location.trim(),
      serviceAreas: serviceAreas.split(',').map((area) => area.trim()).filter(Boolean),
      portfolioUrls: portfolioUrls.split(',').map((url) => url.trim()).filter(Boolean),
      skills: selectedSkills,
    }

    try {
      const savedProfile = profile
        ? await updateProviderProfile(data)
        : await createProviderProfile(data)

      setProfile(savedProfile)
      setSuccess('Your provider profile has been saved successfully.')
    } catch {
      setError('Unable to save your profile. Check your details and try again.')
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <main className="mx-auto max-w-3xl px-6 py-12">
        <p className="text-gray-600">Loading your provider profile...</p>
      </main>
    )
  }

  return (
    <main className="mx-auto max-w-3xl px-6 py-12">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Provider profile</h1>
        <p className="mt-2 text-gray-600">
          Tell customers about your skills, experience and the services you offer.
        </p>
      </div>

      {error && (
        <p role="alert" className="mb-6 rounded-lg bg-red-50 p-4 text-red-700">
          {error}
        </p>
      )}

      {success && (
        <p role="status" className="mb-6 rounded-lg bg-green-50 p-4 text-green-700">
          {success}
        </p>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label htmlFor="bio" className="mb-2 block font-semibold text-gray-800">
            About you
          </label>
          <textarea
            id="bio"
            value={bio}
            onChange={(event) => setBio(event.target.value)}
            minLength={10}
            maxLength={1000}
            required
            rows={5}
            className="w-full rounded-lg border border-gray-300 px-4 py-3"
            placeholder="Describe your skills and experience..."
          />
          <p className="mt-1 text-sm text-gray-500">
            Write between 10 and 1000 characters.
          </p>
        </div>

        <div>
          <label htmlFor="location" className="mb-2 block font-semibold text-gray-800">
            Your location
          </label>
          <input
            id="location"
            value={location}
            onChange={(event) => setLocation(event.target.value)}
            minLength={2}
            maxLength={150}
            required
            className="w-full rounded-lg border border-gray-300 px-4 py-3"
            placeholder="For example, Johannesburg"
          />
        </div>

        <div>
          <label htmlFor="serviceAreas" className="mb-2 block font-semibold text-gray-800">
            Service areas
          </label>
          <input
            id="serviceAreas"
            value={serviceAreas}
            onChange={(event) => setServiceAreas(event.target.value)}
            className="w-full rounded-lg border border-gray-300 px-4 py-3"
            placeholder="For example, Sandton, Midrand, Randburg"
          />
          <p className="mt-1 text-sm text-gray-500">
            Separate each area with a comma.
          </p>
        </div>

        <div>
          <label htmlFor="portfolioUrls" className="mb-2 block font-semibold text-gray-800">
            Portfolio links
          </label>
          <textarea
            id="portfolioUrls"
            value={portfolioUrls}
            onChange={(event) => setPortfolioUrls(event.target.value)}
            rows={3}
            className="w-full rounded-lg border border-gray-300 px-4 py-3"
            placeholder="https://example.com/my-work"
          />
          <p className="mt-1 text-sm text-gray-500">
            Add valid website links, separated by commas. You can leave this blank.
          </p>
        </div>

        <section>
          <h2 className="mb-2 text-xl font-semibold text-gray-900">Your skills</h2>
          <p className="mb-4 text-sm text-gray-600">
            Select the skills you offer and enter your years of experience.
          </p>

          {categories.length === 0 && (
            <p className="text-gray-600">No skills are currently available.</p>
          )}

          <div className="space-y-5">
            {categories.map((category) => (
              <div key={category.id} className="rounded-lg border border-gray-200 p-4">
                <h3 className="mb-3 font-semibold text-gray-800">{category.name}</h3>

                <div className="space-y-3">
                  {(category.skills ?? []).map((skill) => {
                    const selection = selectedSkills.find(
                      (item) => item.skillId === skill.id,
                    )

                    return (
                      <div key={skill.id} className="flex flex-wrap items-center justify-between gap-3">
                        <label className="flex items-center gap-2 text-gray-700">
                          <input
                            type="checkbox"
                            checked={Boolean(selection)}
                            onChange={(event) => toggleSkill(skill.id, event.target.checked)}
                            className="h-4 w-4"
                          />
                          {skill.name}
                        </label>

                        {selection && (
                          <label className="flex items-center gap-2 text-sm text-gray-600">
                            Years of experience
                            <input
                              type="number"
                              min={0}
                              max={60}
                              value={selection.yearsExperience}
                              onChange={(event) =>
                                updateExperience(
                                  skill.id,
                                  Math.max(0, Number(event.target.value)),
                                )
                              }
                              className="w-20 rounded border border-gray-300 px-2 py-1"
                            />
                          </label>
                        )}
                      </div>
                    )
                  })}
                </div>
              </div>
            ))}
          </div>
        </section>

        <button
          type="submit"
          disabled={saving}
          className="w-full rounded-lg bg-blue-700 px-6 py-3 font-semibold text-white hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {saving ? 'Saving...' : profile ? 'Update profile' : 'Create profile'}
        </button>
      </form>
    </main>
  )
}

export default ProviderProfilePage
