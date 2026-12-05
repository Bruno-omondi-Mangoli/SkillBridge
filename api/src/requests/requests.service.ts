import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";

import {
  ListingStatus,
  RequestStatus,
  Role,
} from "../../generated/prisma/index.js";

import { PrismaService } from "../prisma/prisma.service.js";
import { CreateRequestDto } from "./dto/create-request.dto.js";
import { isValidRequestStatusTransition } from "./request-status.rules.js";

@Injectable()
export class RequestsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(customerId: number, dto: CreateRequestDto) {
    const customer = await this.prisma.user.findUnique({
      where: { id: customerId },
      select: { role: true },
    });

    if (!customer || customer.role !== Role.CUSTOMER) {
      throw new ForbiddenException("Only customers can create requests");
    }

    const listing = await this.prisma.serviceListing.findUnique({
      where: { id: dto.listingId },
      select: {
        id: true,
        providerId: true,
        status: true,
      },
    });

    if (!listing || listing.status !== ListingStatus.ACTIVE) {
      throw new NotFoundException("Active listing not found");
    }

    if (listing.providerId === customerId) {
      throw new BadRequestException(
        "You cannot send a request to your own listing",
      );
    }

    return this.prisma.serviceRequest.create({
      data: {
        customerId,
        listingId: dto.listingId,
        message: dto.message,
        preferredDate: dto.preferredDate,
        status: RequestStatus.PENDING,
      },
      include: {
        customer: {
          select: {
            id: true,
            name: true,
          },
        },
        listing: {
          include: {
            category: true,
            provider: {
              select: {
                id: true,
                name: true,
              },
            },
          },
        },
      },
    });
  }

  async findMyRequests(customerId: number) {
    const customer = await this.prisma.user.findUnique({
      where: { id: customerId },
      select: { role: true },
    });

    if (!customer || customer.role !== Role.CUSTOMER) {
      throw new ForbiddenException("Only customers can view their requests");
    }

    return this.prisma.serviceRequest.findMany({
      where: { customerId },
      orderBy: { createdAt: "desc" },
      include: {
        listing: {
          include: {
            category: true,
            provider: {
              select: {
                id: true,
                name: true,
              },
            },
          },
        },
      },
    });
  }

  async findIncomingRequests(providerId: number) {
    const provider = await this.prisma.user.findUnique({
      where: { id: providerId },
      select: { role: true },
    });

    if (!provider || provider.role !== Role.PROVIDER) {
      throw new ForbiddenException("Only providers can view incoming requests");
    }

    return this.prisma.serviceRequest.findMany({
      where: {
        listing: {
          providerId,
        },
      },
      orderBy: { createdAt: "desc" },
      include: {
        customer: {
          select: {
            id: true,
            name: true,
          },
        },
        listing: {
          include: {
            category: true,
          },
        },
      },
    });
  }

  async findOne(requestId: number, userId: number, role: Role) {
    const request = await this.prisma.serviceRequest.findUnique({
      where: { id: requestId },
      include: {
        customer: {
          select: {
            id: true,
            name: true,
          },
        },
        listing: {
          include: {
            category: true,
            provider: {
              select: {
                id: true,
                name: true,
              },
            },
          },
        },
      },
    });

    if (!request) {
      throw new NotFoundException("Request not found");
    }

    const isCustomerOwner =
      role === Role.CUSTOMER && request.customerId === userId;

    const isProviderOwner =
      role === Role.PROVIDER && request.listing.providerId === userId;

    if (!isCustomerOwner && !isProviderOwner) {
      throw new ForbiddenException("You cannot view this request");
    }

    return request;
  }

  async changeStatus(
    requestId: number,
    userId: number,
    role: Role,
    nextStatus: RequestStatus,
  ) {
    const request = await this.prisma.serviceRequest.findUnique({
      where: { id: requestId },
      include: {
        listing: {
          select: {
            providerId: true,
          },
        },
      },
    });

    if (!request) {
      throw new NotFoundException("Request not found");
    }

    if (nextStatus === RequestStatus.CANCELLED) {
      if (role !== Role.CUSTOMER || request.customerId !== userId) {
        throw new ForbiddenException(
          "Only the customer who created this request can cancel it",
        );
      }
    } else {
      if (role !== Role.PROVIDER || request.listing.providerId !== userId) {
        throw new ForbiddenException(
          "Only the provider who owns this listing can update this request",
        );
      }
    }

    if (
      !isValidRequestStatusTransition(request.status, nextStatus)
    ) {
      throw new BadRequestException(
        `Cannot change request status from ${request.status} to ${nextStatus}`,
      );
    }

    const updateResult = await this.prisma.serviceRequest.updateMany({
      where: {
        id: requestId,
        status: request.status,
      },
      data: {
        status: nextStatus,
      },
    });

    if (updateResult.count === 0) {
      throw new ConflictException(
        "This request was updated by someone else. Please refresh and try again",
      );
    }

    return this.prisma.serviceRequest.findUnique({
      where: { id: requestId },
      include: {
        customer: {
          select: {
            id: true,
            name: true,
          },
        },
        listing: {
          include: {
            category: true,
            provider: {
              select: {
                id: true,
                name: true,
              },
            },
          },
        },
      },
    });
  }
}