
import {
  BadRequestException,
  ConflictException,
  NotFoundException,
} from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service.js";
import { ProvidersService } from "./providers.service.js";

describe("ProvidersService", () => {
  const createPrismaMock = () => ({
    providerProfile: {
      findUnique: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
    },
    skill: {
      findMany: vi.fn(),
    },
  });

  it("should reject creating a second provider profile", async () => {
    const prisma = createPrismaMock();

    prisma.providerProfile.findUnique.mockResolvedValue({
      id: 1,
      userId: 10,
    });

    const service = new ProvidersService(
      prisma as unknown as PrismaService,
    );

    await expect(
      service.createProfile(10, {
        bio: "Experienced plumbing service provider",
        location: "Nakuru",
      }),
    ).rejects.toBeInstanceOf(ConflictException);

    expect(prisma.providerProfile.create).not.toHaveBeenCalled();
  });

  it("should reject duplicate skills in a provider profile", async () => {
    const prisma = createPrismaMock();

    prisma.providerProfile.findUnique.mockResolvedValue(null);

    const service = new ProvidersService(
      prisma as unknown as PrismaService,
    );

    await expect(
      service.createProfile(10, {
        bio: "Experienced plumbing service provider",
        location: "Nakuru",
        skills: [
          { skillId: 1, yearsExperience: 3 },
          { skillId: 1, yearsExperience: 5 },
        ],
      }),
    ).rejects.toBeInstanceOf(BadRequestException);

    expect(prisma.providerProfile.create).not.toHaveBeenCalled();
  });

  it("should reject skills that do not exist", async () => {
    const prisma = createPrismaMock();

    prisma.providerProfile.findUnique.mockResolvedValue(null);
    prisma.skill.findMany.mockResolvedValue([]);

    const service = new ProvidersService(
      prisma as unknown as PrismaService,
    );

    await expect(
      service.createProfile(10, {
        bio: "Experienced plumbing service provider",
        location: "Nakuru",
        skills: [
          { skillId: 99, yearsExperience: 2 },
        ],
      }),
    ).rejects.toBeInstanceOf(BadRequestException);

    expect(prisma.providerProfile.create).not.toHaveBeenCalled();
  });

  it("should reject retrieving a public profile that does not exist", async () => {
    const prisma = createPrismaMock();

    prisma.providerProfile.findUnique.mockResolvedValue(null);

    const service = new ProvidersService(
      prisma as unknown as PrismaService,
    );

    await expect(
      service.getPublicProfile(10),
    ).rejects.toBeInstanceOf(NotFoundException);
  });

  it("should update an existing provider profile", async () => {
    const prisma = createPrismaMock();

    prisma.providerProfile.findUnique.mockResolvedValue({
      id: 1,
      userId: 10,
    });

    prisma.providerProfile.update.mockResolvedValue({
      id: 1,
      userId: 10,
      bio: "Updated plumbing services",
      location: "Nakuru",
    });

    const service = new ProvidersService(
      prisma as unknown as PrismaService,
    );

    await service.updateProfile(10, {
      bio: "Updated plumbing services",
    });

    expect(prisma.providerProfile.update).toHaveBeenCalled();
  });
});
