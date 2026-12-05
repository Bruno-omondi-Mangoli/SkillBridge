
import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";

import {
  RequestStatus,
  Role,
} from "../../generated/prisma/index.js";

import { PrismaService } from "../prisma/prisma.service.js";
import { CreateReviewDto } from "./dto/create-review.dto.js";

@Injectable()
export class ReviewsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(
    requestId: number,
    customerId: number,
    dto: CreateReviewDto,
  ) {
    try {
      return await this.prisma.$transaction(async (transaction) => {
        const serviceRequest =
          await transaction.serviceRequest.findUnique({
            where: { id: requestId },
            include: {
              review: true,
              listing: {
                select: {
                  providerId: true,
                },
              },
            },
          });

        if (!serviceRequest) {
          throw new NotFoundException("Request not found");
        }

        if (serviceRequest.customerId !== customerId) {
          throw new ForbiddenException(
            "You can only review your own requests",
          );
        }

        if (serviceRequest.status !== RequestStatus.COMPLETED) {
          throw new BadRequestException(
            "You can only review completed requests",
          );
        }

        if (serviceRequest.review) {
          throw new ConflictException(
            "This request has already been reviewed",
          );
        }

        const providerId = serviceRequest.listing.providerId;

        const providerProfile =
          await transaction.providerProfile.findUnique({
            where: { userId: providerId },
            select: { userId: true },
          });

        if (!providerProfile) {
          throw new NotFoundException(
            "Provider profile not found",
          );
        }

        const review = await transaction.review.create({
          data: {
            requestId,
            authorId: customerId,
            providerId,
            rating: dto.rating,
            comment: dto.comment,
          },
          include: {
            author: {
              select: {
                id: true,
                name: true,
              },
            },
          },
        });

        const ratingSummary =
          await transaction.review.aggregate({
            where: { providerId },
            _avg: { rating: true },
            _count: { _all: true },
          });

        await transaction.providerProfile.update({
          where: { userId: providerId },
          data: {
            averageRating: ratingSummary._avg.rating ?? 0,
            reviewCount: ratingSummary._count._all,
          },
        });

        return review;
      });
    } catch (error: unknown) {
      if (
        typeof error === "object" &&
        error !== null &&
        "code" in error &&
        error.code === "P2002"
      ) {
        throw new ConflictException(
          "This request has already been reviewed",
        );
      }

      throw error;
    }
  }

  async findProviderReviews(providerId: number) {
    const provider = await this.prisma.user.findUnique({
      where: { id: providerId },
      select: {
        id: true,
        role: true,
      },
    });

    if (!provider || provider.role !== Role.PROVIDER) {
      throw new NotFoundException("Provider not found");
    }

    return this.prisma.review.findMany({
      where: { providerId },
      orderBy: { createdAt: "desc" },
      include: {
        author: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    });
  }
}
