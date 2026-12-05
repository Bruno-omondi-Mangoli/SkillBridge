export interface ProviderSkill {
  skillId: number
  yearsExperience: number
  skill: {
    id: number
    name: string
    category?: {
      id: number
      name: string
      slug: string
    }
  }
}

export interface ProviderProfile {
  id: number
  userId: number
  bio: string
  location: string
  serviceAreas: string[]
  portfolioUrls: string[]
  averageRating: number
  reviewCount: number
  user?: {
    id: number
    name: string
  }
  skills: ProviderSkill[]
}

export interface ProviderSkillInput {
  skillId: number
  yearsExperience: number
}

export interface CreateProviderProfileData {
  bio: string
  location: string
  serviceAreas: string[]
  portfolioUrls: string[]
  skills: ProviderSkillInput[]
}

export type UpdateProviderProfileData =
  Partial<CreateProviderProfileData>
