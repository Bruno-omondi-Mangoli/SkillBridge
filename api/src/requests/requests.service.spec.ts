
import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  NotFoundException,
} from "@nestjs/common";
import { describe, expect, it, vi } from "vitest";

import {
  ListingStatus,
  RequestStatus,
  Role,
} from "../../generated/prisma/index.js";

import { PrismaService } from "../prisma/prisma.service.js";
import { RequestsService } from "./requests.service.js";

describe("RequestsService", () => {
  const createPrismaMock = () => ({
    user: {
      findUnique: vi.fn(),
    },
    serviceListing: {
      findUnique: vi.fn(),
    },
    serviceRequest: {
      create: vi.fn(),
      findMany: vi.fn(),
      findUnique: vi.fn(),
      updateMany: vi.fn(),
    },
  });

  it("should create a request for an active listing", async () => {
    const prisma = createPrismaMock();

    prisma.user.findUnique.mockResolvedValue({
      role: Role.CUSTOMER,
    });

    prisma.serviceListing.findUnique.mockResolvedValue({
      id: 1,
      providerId: 20,
      status: ListingStatus.ACTIVE,
    });

    prisma.serviceRequest.create.mockResolvedValue({
      id: 1,
      customerId: 10,
      listingId: 1,
      status: RequestStatus.PENDING,
    });

    const service = new RequestsService(
      prisma as unknown as PrismaService,
    );

    await service.create(10, {
      listingId: 1,
      message: "I need help repairing a leaking tap",
      preferredDate: "2026-12-10",
    });

    expect(prisma.serviceRequest.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          customerId: 10,
          listingId: 1,
          status: RequestStatus.PENDING,
        }),
      }),
    );
  });

  it("should reject request creation by a non-customer", async () => {
    const prisma = createPrismaMock();

    prisma.user.findUnique.mockResolvedValue({
      role: Role.PROVIDER,
    });

    const service = new RequestsService(
      prisma as unknown as PrismaService,
    );

    await expect(
      service.create(10, {
        listingId: 1,
        message: "I need help",
        preferredDate: "2026-12-10",
      }),
    ).rejects.toBeInstanceOf(ForbiddenException);

    expect(prisma.serviceListing.findUnique).not.toHaveBeenCalled();
    expect(prisma.serviceRequest.create).not.toHaveBeenCalled();
  });

  it("should reject requests for listings that do not exist", async () => {
    const prisma = createPrismaMock();

    prisma.user.findUnique.mockResolvedValue({
      role: Role.CUSTOMER,
    });

    prisma.serviceListing.findUnique.mockResolvedValue(null);

    const service = new RequestsService(
      prisma as unknown as PrismaService,
    );

    await expect(
      service.create(10, {
        listingId: 99,
        message: "I need help",
        preferredDate: "2026-12-10",
      }),
    ).rejects.toBeInstanceOf(NotFoundException);

    expect(prisma.serviceRequest.create).not.toHaveBeenCalled();
  });

  it("should reject requests for hidden listings", async () => {
    const prisma = createPrismaMock();

    prisma.user.findUnique.mockResolvedValue({
      role: Role.CUSTOMER,
    });

    prisma.serviceListing.findUnique.mockResolvedValue({
      id: 1,
      providerId: 20,
      status: ListingStatus.HIDDEN,
    });

    const service = new RequestsService(
      prisma as unknown as PrismaService,
    );

    await expect(
      service.create(10, {
        listingId: 1,
        message: "I need help",
        preferredDate: "2026-12-10",
      }),
    ).rejects.toBeInstanceOf(NotFoundException);

    expect(prisma.serviceRequest.create).not.toHaveBeenCalled();
  });

  it("should reject customers requesting their own listings", async () => {
    const prisma = createPrismaMock();

    prisma.user.findUnique.mockResolvedValue({
      role: Role.CUSTOMER,
    });

    prisma.serviceListing.findUnique.mockResolvedValue({
      id: 1,
      providerId: 10,
      status: ListingStatus.ACTIVE,
    });

    const service = new RequestsService(
      prisma as unknown as PrismaService,
    );

    await expect(
      service.create(10, {
        listingId: 1,
        message: "I need help",
        preferredDate: "2026-12-10",
      }),
    ).rejects.toBeInstanceOf(BadRequestException);

    expect(prisma.serviceRequest.create).not.toHaveBeenCalled();
  });

  it("should reject viewing a request that does not exist", async () => {
    const prisma = createPrismaMock();

    prisma.serviceRequest.findUnique.mockResolvedValue(null);

    const service = new RequestsService(
      prisma as unknown as PrismaService,
    );

    await expect(
      service.findOne(99, 10, Role.CUSTOMER),
    ).rejects.toBeInstanceOf(NotFoundException);
  });

  it("should reject customers viewing another customer's request", async () => {
    const prisma = createPrismaMock();

    prisma.serviceRequest.findUnique.mockResolvedValue({
      id: 1,
      customerId: 20,
      listing: {
        providerId: 30,
      },
    });

    const service = new RequestsService(
      prisma as unknown as PrismaService,
    );

    await expect(
      service.findOne(1, 10, Role.CUSTOMER),
    ).rejects.toBeInstanceOf(ForbiddenException);
  });

  it("should reject providers viewing requests for another provider's listing", async () => {
    const prisma = createPrismaMock();

    prisma.serviceRequest.findUnique.mockResolvedValue({
      id: 1,
      customerId: 10,
      listing: {
        providerId: 30,
      },
    });

    const service = new RequestsService(
      prisma as unknown as PrismaService,
    );

    await expect(
      service.findOne(1, 20, Role.PROVIDER),
    ).rejects.toBeInstanceOf(ForbiddenException);
  });

  it("should reject a provider accepting a request for another provider's listing", async () => {
    const prisma = createPrismaMock();

    prisma.serviceRequest.findUnique.mockResolvedValue({
      id: 1,
      customerId: 10,
      status: RequestStatus.PENDING,
      listing: {
        providerId: 30,
      },
    });

    const service = new RequestsService(
      prisma as unknown as PrismaService,
    );

    await expect(
      service.changeStatus(
        1,
        20,
        Role.PROVIDER,
        RequestStatus.ACCEPTED,
      ),
    ).rejects.toBeInstanceOf(ForbiddenException);

    expect(prisma.serviceRequest.updateMany).not.toHaveBeenCalled();
  });

  it("should reject a customer cancelling another customer's request", async () => {
    const prisma = createPrismaMock();

    prisma.serviceRequest.findUnique.mockResolvedValue({
      id: 1,
      customerId: 20,
      status: RequestStatus.PENDING,
      listing: {
        providerId: 30,
      },
    });

    const service = new RequestsService(
      prisma as unknown as PrismaService,
    );

    await expect(
      service.changeStatus(
        1,
        10,
        Role.CUSTOMER,
        RequestStatus.CANCELLED,
      ),
    ).rejects.toBeInstanceOf(ForbiddenException);

    expect(prisma.serviceRequest.updateMany).not.toHaveBeenCalled();
  });

  it("should reject invalid status transitions", async () => {
    const prisma = createPrismaMock();

    prisma.serviceRequest.findUnique.mockResolvedValue({
      id: 1,
      customerId: 10,
      status: RequestStatus.PENDING,
      listing: {
        providerId: 20,
      },
    });

    const service = new RequestsService(
      prisma as unknown as PrismaService,
    );

    await expect(
      service.changeStatus(
        1,
        20,
        Role.PROVIDER,
        RequestStatus.COMPLETED,
      ),
    ).rejects.toBeInstanceOf(BadRequestException);

    expect(prisma.serviceRequest.updateMany).not.toHaveBeenCalled();
  });

  it("should reject a status update when another user changed the request first", async () => {
    const prisma = createPrismaMock();

    prisma.serviceRequest.findUnique.mockResolvedValue({
      id: 1,
      customerId: 10,
      status: RequestStatus.PENDING,
      listing: {
        providerId: 20,
      },
    });

    prisma.serviceRequest.updateMany.mockResolvedValue({
      count: 0,
    });

    const service = new RequestsService(
      prisma as unknown as PrismaService,
    );

    await expect(
      service.changeStatus(
        1,
        20,
        Role.PROVIDER,
        RequestStatus.ACCEPTED,
      ),
    ).rejects.toBeInstanceOf(ConflictException);
  });
});
