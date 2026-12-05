
import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  NotFoundException,
} from "@nestjs/common";

import {
  RequestStatus,
  Role,
} from "../../generated/prisma/index.js";

import { PrismaService } from "../prisma/prisma.service.js";
import { ReviewsService } from "./reviews.service.js";

describe("ReviewsService", () => {
  const createTestService = () => {
    const transaction = {
      serviceRequest: {
        findUnique: vi.fn(),
      },
      providerProfile: {
        findUnique: vi.fn(),
        update: vi.fn(),
      },
      review: {
        create: vi.fn(),
        aggregate: vi.fn(),
      },
    };

    const prisma = {
      $transaction: vi.fn(
        (callback: (tx: typeof transaction) => Promise<unknown>) =>
          callback(transaction),
      ),
      user: {
        findUnique: vi.fn(),
      },
      review: {
        findMany: vi.fn(),
      },
    };

    const service = new ReviewsService(
      prisma as unknown as PrismaService,
    );

    return { service, prisma, transaction };
  };

  const completedRequest = {
    id: 50,
    customerId: 10,
    status: RequestStatus.COMPLETED,
    review: null,
    listing: {
      providerId: 20,
    },
  };

  it("should create a review and update the provider rating", async () => {
    const { service, transaction } = createTestService();

    transaction.serviceRequest.findUnique.mockResolvedValue(
      completedRequest,
    );

    transaction.providerProfile.findUnique.mockResolvedValue({
      userId: 20,
    });

    transaction.review.create.mockResolvedValue({
      id: 1,
      requestId: 50,
      authorId: 10,
      providerId: 20,
      rating: 5,
      comment: "Excellent service",
    });

    transaction.review.aggregate.mockResolvedValue({
      _avg: { rating: 5 },
      _count: { _all: 1 },
    });

    transaction.providerProfile.update.mockResolvedValue({
      userId: 20,
      averageRating: 5,
      reviewCount: 1,
    });

    const result = await service.create(50, 10, {
      rating: 5,
      comment: "Excellent service",
    });

    expect(result).toMatchObject({
      requestId: 50,
      authorId: 10,
      providerId: 20,
      rating: 5,
    });

    expect(transaction.review.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          requestId: 50,
          authorId: 10,
          providerId: 20,
          rating: 5,
        }),
      }),
    );

    expect(transaction.providerProfile.update).toHaveBeenCalledWith({
      where: { userId: 20 },
      data: {
        averageRating: 5,
        reviewCount: 1,
      },
    });
  });

  it("should reject a request that does not exist", async () => {
    const { service, transaction } = createTestService();

    transaction.serviceRequest.findUnique.mockResolvedValue(null);

    await expect(
      service.create(50, 10, { rating: 5 }),
    ).rejects.toBeInstanceOf(NotFoundException);

    expect(transaction.review.create).not.toHaveBeenCalled();
  });

  it("should reject a review from someone who does not own the request", async () => {
    const { service, transaction } = createTestService();

    transaction.serviceRequest.findUnique.mockResolvedValue({
      ...completedRequest,
      customerId: 99,
    });

    await expect(
      service.create(50, 10, { rating: 5 }),
    ).rejects.toBeInstanceOf(ForbiddenException);

    expect(transaction.review.create).not.toHaveBeenCalled();
  });

  it("should reject a request that is not completed", async () => {
    const { service, transaction } = createTestService();

    transaction.serviceRequest.findUnique.mockResolvedValue({
      ...completedRequest,
      status: RequestStatus.ACCEPTED,
    });

    await expect(
      service.create(50, 10, { rating: 5 }),
    ).rejects.toBeInstanceOf(BadRequestException);

    expect(transaction.review.create).not.toHaveBeenCalled();
  });

  it("should reject a request that already has a review", async () => {
    const { service, transaction } = createTestService();

    transaction.serviceRequest.findUnique.mockResolvedValue({
      ...completedRequest,
      review: { id: 1 },
    });

    await expect(
      service.create(50, 10, { rating: 5 }),
    ).rejects.toBeInstanceOf(ConflictException);

    expect(transaction.review.create).not.toHaveBeenCalled();
  });

  it("should reject a provider without a profile", async () => {
    const { service, transaction } = createTestService();

    transaction.serviceRequest.findUnique.mockResolvedValue(
      completedRequest,
    );

    transaction.providerProfile.findUnique.mockResolvedValue(null);

    await expect(
      service.create(50, 10, { rating: 5 }),
    ).rejects.toBeInstanceOf(NotFoundException);

    expect(transaction.review.create).not.toHaveBeenCalled();
  });

  it("should return reviews for an existing provider", async () => {
    const { service, prisma } = createTestService();

    prisma.user.findUnique.mockResolvedValue({
      id: 20,
      role: Role.PROVIDER,
    });

    prisma.review.findMany.mockResolvedValue([
      {
        id: 1,
        rating: 4,
        comment: "Good service",
      },
    ]);

    const result = await service.findProviderReviews(20);

    expect(result).toHaveLength(1);
    expect(prisma.review.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { providerId: 20 },
      }),
    );
  });

  it("should reject looking up a user who is not a provider", async () => {
    const { service, prisma } = createTestService();

    prisma.user.findUnique.mockResolvedValue({
      id: 10,
      role: Role.CUSTOMER,
    });

    await expect(
      service.findProviderReviews(10),
    ).rejects.toBeInstanceOf(NotFoundException);

    expect(prisma.review.findMany).not.toHaveBeenCalled();
  });
});
