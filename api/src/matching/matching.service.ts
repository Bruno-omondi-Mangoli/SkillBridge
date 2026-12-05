
import {
  BadRequestException,
  Injectable,
  NotFoundException
} from "@nestjs/common";

import {
  ListingStatus,
  Role,
  UserStatus,
} from "../../generated/prisma/index.js";

import { PrismaService } from "../prisma/prisma.service.js";
import { calculateMatchScore } from "./match-score.js";

@Injectable()
export class MatchingService {
  constructor(private readonly prisma: PrismaService) {}

  async findMatches(
    categoryId: number,
    location: string,
    requestedDate: string,
  ) {
    if (!Number.isInteger(categoryId) || categoryId <= 0) {
      throw new BadRequestException(
        "A valid categoryId is required.",
      );
    }

    if (!location || !location.trim()) {
      throw new BadRequestException(
        "A location is required.",
      );
    }

    const parsedDate = new Date(requestedDate);

    if (
      !requestedDate ||
      Number.isNaN(parsedDate.getTime()) ||
      !/^\d{4}-\d{2}-\d{2}$/.test(requestedDate) ||
      parsedDate.toISOString().slice(0, 10) !== requestedDate
    ) {
      throw new BadRequestException(
        "Date must be a valid date in YYYY-MM-DD format.",
      );
    }

    const category = await this.prisma.category.findUnique({
      where: { id: categoryId },
      select: {
        id: true,
        name: true,
      },
    });

    if (!category) {
      throw new NotFoundException(
  "The requested category does not exist.",
);
    }

    const providers = await this.prisma.user.findMany({
      where: {
        role: Role.PROVIDER,
        status: UserStatus.ACTIVE,
        providerProfile: {
          isNot: null,
        },
        listings: {
          some: {
            categoryId,
            status: ListingStatus.ACTIVE,
          },
        },
      },
      include: {
        providerProfile: {
          include: {
            skills: {
              include: {
                skill: {
                  include: {
                    category: true,
                  },
                },
              },
            },
            availability: true,
          },
        },
        listings: {
          where: {
            categoryId,
            status: ListingStatus.ACTIVE,
          },
          include: {
            category: true,
          },
          orderBy: {
            createdAt: "desc",
          },
        },
      },
    });

    const requestedDay = parsedDate.getUTCDay();

    const matches = providers.flatMap((provider) => {
      const profile = provider.providerProfile;

      if (!profile || provider.listings.length === 0) {
        return [];
      }

      const skills = profile.skills.map((providerSkill) => ({
        id: providerSkill.skill.id,
        name: providerSkill.skill.name,
        categoryId: providerSkill.skill.categoryId,
        categoryName: providerSkill.skill.category.name,
        yearsExperience: providerSkill.yearsExperience,
      }));

      const matchingSkills = skills.filter(
        (skill) => skill.categoryId === categoryId,
      );

      const serviceMatch =
        provider.listings.some(
          (listing) => listing.categoryId === categoryId,
        ) || matchingSkills.length > 0;

      const hasAvailabilitySlots =
        profile.availability.length > 0;

      const availableOnRequestedDate =
        profile.availability.some(
          (slot) => slot.dayOfWeek === requestedDay,
        );

      const score = calculateMatchScore({
        serviceMatch,
        requestedLocation: location,
        providerLocation: profile.location,
        serviceAreas: profile.serviceAreas,
        hasAvailabilitySlots,
        availableOnRequestedDate,
        averageRating: profile.averageRating,
      });

      return [
        {
          provider: {
            id: provider.id,
            name: provider.name,
            profile: {
              bio: profile.bio,
              location: profile.location,
              serviceAreas: profile.serviceAreas,
              averageRating: profile.averageRating,
              reviewCount: profile.reviewCount,
              skills,
            },
          },
          listings: provider.listings,
          score: score.total,
          scoreBreakdown: score,
        },
      ];
    });

    return {
      category,
      requestedLocation: location.trim(),
      requestedDate,
      total: matches.length,
      data: matches.sort(
        (first, second) => second.score - first.score,
      ),
    };
  }
}
