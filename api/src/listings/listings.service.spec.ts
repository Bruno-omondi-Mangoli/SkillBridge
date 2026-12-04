
import { ForbiddenException } from "@nestjs/common";
import { Role } from "../../generated/prisma/index.js";
import { PrismaService } from "../prisma/prisma.service.js";
import { ListingsService } from "./listings.service.js";

describe("ListingsService", () => {
  const createPrismaMock = () => ({
    user: {
      findUnique: vi.fn(),
    },
    category: {
      findUnique: vi.fn(),
    },
    serviceListing: {
      create: vi.fn(),
      findMany: vi.fn(),
      count: vi.fn(),
      findFirst: vi.fn(),
      findUnique: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
    },
    $transaction: vi.fn(),
  });

  it("should reject listing creation by a customer", async () => {
    const prisma = createPrismaMock();
    prisma.user.findUnique.mockResolvedValue({
      role: Role.CUSTOMER,
    });

    const service = new ListingsService(
      prisma as unknown as PrismaService,
    );

    await expect(
      service.create(1, {
        categoryId: 1,
        title: "Plumbing services",
        description: "Professional plumbing services",
        location: "Nakuru",
      }),
    ).rejects.toBeInstanceOf(ForbiddenException);
  });

  it("should prevent a provider from updating another provider's listing", async () => {
    const prisma = createPrismaMock();
    prisma.serviceListing.findUnique.mockResolvedValue({
      id: 1,
      providerId: 20,
    });

    const service = new ListingsService(
      prisma as unknown as PrismaService,
    );

    await expect(
      service.update(1, 10, Role.PROVIDER, {
        title: "Updated listing",
      }),
    ).rejects.toBeInstanceOf(ForbiddenException);

    expect(prisma.serviceListing.update).not.toHaveBeenCalled();
  });

  it("should prevent a provider from deleting another provider's listing", async () => {
    const prisma = createPrismaMock();
    prisma.serviceListing.findUnique.mockResolvedValue({
      id: 1,
      providerId: 20,
    });

    const service = new ListingsService(
      prisma as unknown as PrismaService,
    );

    await expect(
      service.remove(1, 10, Role.PROVIDER),
    ).rejects.toBeInstanceOf(ForbiddenException);

    expect(prisma.serviceListing.delete).not.toHaveBeenCalled();
  });

  it("should return listings with pagination metadata", async () => {
    const prisma = createPrismaMock();
    const listings = [
      {
        id: 1,
        title: "Plumbing services",
      },
    ];

    prisma.$transaction.mockResolvedValue([listings, 1]);

    const service = new ListingsService(
      prisma as unknown as PrismaService,
    );

    const result = await service.findAll({
      page: "2",
      limit: "5",
      search: "plumbing",
    });

    expect(result).toEqual({
      data: listings,
      meta: {
        page: 2,
        limit: 5,
        total: 1,
        totalPages: 1,
      },
    });
  });
});
