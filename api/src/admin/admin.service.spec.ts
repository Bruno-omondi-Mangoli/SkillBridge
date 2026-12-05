
import {
  ForbiddenException,
  NotFoundException,
} from "@nestjs/common";
import {
  ListingStatus,
  UserStatus,
} from "../../generated/prisma/index.js";
import { PrismaService } from "../prisma/prisma.service.js";
import { AdminService } from "./admin.service.js";

describe("AdminService", () => {
  const createPrismaMock = () => ({
    user: {
      findMany: vi.fn(),
      findUnique: vi.fn(),
      update: vi.fn(),
    },
    serviceListing: {
      findMany: vi.fn(),
      findUnique: vi.fn(),
      update: vi.fn(),
    },
  });

  it("should return users without password hashes", async () => {
    const prisma = createPrismaMock();
    prisma.user.findMany.mockResolvedValue([]);

    const service = new AdminService(
      prisma as unknown as PrismaService,
    );

    await service.findAllUsers();

    expect(prisma.user.findMany).toHaveBeenCalledWith({
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        status: true,
        createdAt: true,
      },
    });
  });

  it("should prevent an admin from suspending their own account", async () => {
    const prisma = createPrismaMock();

    const service = new AdminService(
      prisma as unknown as PrismaService,
    );

    await expect(
      service.suspendUser(1, 1),
    ).rejects.toBeInstanceOf(ForbiddenException);

    expect(prisma.user.update).not.toHaveBeenCalled();
  });

  it("should reject suspending a user who does not exist", async () => {
    const prisma = createPrismaMock();
    prisma.user.findUnique.mockResolvedValue(null);

    const service = new AdminService(
      prisma as unknown as PrismaService,
    );

    await expect(
      service.suspendUser(2, 1),
    ).rejects.toBeInstanceOf(NotFoundException);

    expect(prisma.user.update).not.toHaveBeenCalled();
  });

  it("should suspend an existing user", async () => {
    const prisma = createPrismaMock();

    prisma.user.findUnique.mockResolvedValue({ id: 2 });
    prisma.user.update.mockResolvedValue({
      id: 2,
      status: UserStatus.SUSPENDED,
    });

    const service = new AdminService(
      prisma as unknown as PrismaService,
    );

    const result = await service.suspendUser(2, 1);

    expect(result.status).toBe(UserStatus.SUSPENDED);
    expect(prisma.user.update).toHaveBeenCalledWith({
      where: { id: 2 },
      data: { status: UserStatus.SUSPENDED },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        status: true,
      },
    });
  });

  it("should activate an existing user", async () => {
    const prisma = createPrismaMock();

    prisma.user.findUnique.mockResolvedValue({ id: 2 });
    prisma.user.update.mockResolvedValue({
      id: 2,
      status: UserStatus.ACTIVE,
    });

    const service = new AdminService(
      prisma as unknown as PrismaService,
    );

    const result = await service.activateUser(2);

    expect(result.status).toBe(UserStatus.ACTIVE);
  });

  it("should reject activating a user who does not exist", async () => {
    const prisma = createPrismaMock();
    prisma.user.findUnique.mockResolvedValue(null);

    const service = new AdminService(
      prisma as unknown as PrismaService,
    );

    await expect(
      service.activateUser(99),
    ).rejects.toBeInstanceOf(NotFoundException);

    expect(prisma.user.update).not.toHaveBeenCalled();
  });

  it("should return all listings for the admin", async () => {
    const prisma = createPrismaMock();
    prisma.serviceListing.findMany.mockResolvedValue([]);

    const service = new AdminService(
      prisma as unknown as PrismaService,
    );

    await service.findAllListings();

    expect(
      prisma.serviceListing.findMany,
    ).toHaveBeenCalledWith({
      orderBy: { createdAt: "desc" },
      include: {
        category: {
          select: {
            id: true,
            name: true,
          },
        },
        provider: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    });
  });

  it("should reject hiding a listing that does not exist", async () => {
    const prisma = createPrismaMock();
    prisma.serviceListing.findUnique.mockResolvedValue(null);

    const service = new AdminService(
      prisma as unknown as PrismaService,
    );

    await expect(
      service.hideListing(99),
    ).rejects.toBeInstanceOf(NotFoundException);

    expect(prisma.serviceListing.update).not.toHaveBeenCalled();
  });

  it("should hide an existing listing", async () => {
    const prisma = createPrismaMock();

    prisma.serviceListing.findUnique.mockResolvedValue({ id: 5 });
    prisma.serviceListing.update.mockResolvedValue({
      id: 5,
      status: ListingStatus.HIDDEN,
    });

    const service = new AdminService(
      prisma as unknown as PrismaService,
    );

    const result = await service.hideListing(5);

    expect(result.status).toBe(ListingStatus.HIDDEN);
    expect(prisma.serviceListing.update).toHaveBeenCalledWith({
      where: { id: 5 },
      data: { status: ListingStatus.HIDDEN },
    });
  });

  it("should restore an existing listing", async () => {
    const prisma = createPrismaMock();

    prisma.serviceListing.findUnique.mockResolvedValue({ id: 5 });
    prisma.serviceListing.update.mockResolvedValue({
      id: 5,
      status: ListingStatus.ACTIVE,
    });

    const service = new AdminService(
      prisma as unknown as PrismaService,
    );

    const result = await service.restoreListing(5);

    expect(result.status).toBe(ListingStatus.ACTIVE);
    expect(prisma.serviceListing.update).toHaveBeenCalledWith({
      where: { id: 5 },
      data: { status: ListingStatus.ACTIVE },
    });
  });

  it("should reject restoring a listing that does not exist", async () => {
    const prisma = createPrismaMock();
    prisma.serviceListing.findUnique.mockResolvedValue(null);

    const service = new AdminService(
      prisma as unknown as PrismaService,
    );

    await expect(
      service.restoreListing(99),
    ).rejects.toBeInstanceOf(NotFoundException);

    expect(prisma.serviceListing.update).not.toHaveBeenCalled();
  });
});
