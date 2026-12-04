
import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service.js";
import { CreateProviderProfileDto } from "./dto/create-provider-profile.dto.js";
import { UpdateProviderProfileDto } from "./dto/update-provider-profile.dto.js";

@Injectable()
export class ProvidersService {
  constructor(private readonly prisma: PrismaService) {}

  private async validateSkills(
    skills: { skillId: number; yearsExperience: number }[],
  ): Promise<void> {
    const skillIds = skills.map((skill) => skill.skillId);
    const uniqueSkillIds = new Set(skillIds);

    if (uniqueSkillIds.size !== skillIds.length) {
      throw new BadRequestException(
        "A skill cannot be added more than once",
      );
    }

    if (skillIds.length === 0) {
      return;
    }

    const existingSkills = await this.prisma.skill.findMany({
      where: {
        id: { in: skillIds },
      },
      select: { id: true },
    });

    if (existingSkills.length !== skillIds.length) {
      throw new BadRequestException(
        "One or more selected skills do not exist",
      );
    }
  }

  async getMyProfile(userId: number) {
    const profile = await this.prisma.providerProfile.findUnique({
      where: { userId },
      include: {
        user: {
          select: {
            id: true,
            name: true,
          },
        },
        skills: {
          include: {
            skill: {
              include: {
                category: true,
              },
            },
          },
        },
      },
    });

    return profile;
  }

  async getPublicProfile(userId: number) {
    const profile = await this.prisma.providerProfile.findUnique({
      where: { userId },
      include: {
        user: {
          select: {
            id: true,
            name: true,
          },
        },
        skills: {
          include: {
            skill: {
              include: {
                category: true,
              },
            },
          },
        },
      },
    });

    if (!profile) {
      throw new NotFoundException("Provider profile not found");
    }

    return profile;
  }

  async createProfile(
    userId: number,
    dto: CreateProviderProfileDto,
  ) {
    const existingProfile =
      await this.prisma.providerProfile.findUnique({
        where: { userId },
      });

    if (existingProfile) {
      throw new ConflictException(
        "You already have a provider profile",
      );
    }

    const skills = dto.skills ?? [];

    await this.validateSkills(skills);

    return this.prisma.providerProfile.create({
      data: {
        userId,
        bio: dto.bio,
        location: dto.location,
        serviceAreas: dto.serviceAreas ?? [],
        portfolioUrls: dto.portfolioUrls ?? [],
        skills: {
          create: skills.map((skill) => ({
            yearsExperience: skill.yearsExperience,
            skill: {
              connect: { id: skill.skillId },
            },
          })),
        },
      },
      include: {
        skills: {
          include: {
            skill: true,
          },
        },
      },
    });
  }

  async updateProfile(
    userId: number,
    dto: UpdateProviderProfileDto,
  ) {
    const existingProfile =
      await this.prisma.providerProfile.findUnique({
        where: { userId },
      });

    if (!existingProfile) {
      throw new NotFoundException(
        "Create your provider profile before updating it",
      );
    }

    const { skills, ...profileData } = dto;

    if (skills !== undefined) {
      await this.validateSkills(skills);
    }

    return this.prisma.providerProfile.update({
      where: { userId },
      data: {
        ...profileData,
        ...(skills !== undefined
          ? {
              skills: {
                deleteMany: {},
                create: skills.map((skill) => ({
                  yearsExperience: skill.yearsExperience,
                  skill: {
                    connect: { id: skill.skillId },
                  },
                })),
              },
            }
          : {}),
      },
      include: {
        skills: {
          include: {
            skill: true,
          },
        },
      },
    });
  }
}
