import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { ListingStatus, Role } from "../../generated/prisma/index.js";
import { PrismaService } from "../prisma/prisma.service.js";
import { CreateListingDto } from "./dto/create-listing.dto.js";
import { UpdateListingDto } from "./dto/update-listing.dto.js";
import { ListListingsQueryDto } from "./dto/list-listings-query.dto.js";

@Injectable()
export class ListingsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(providerId: number, dto: CreateListingDto) {
    const provider = await this.prisma.user.findUnique({
      where: { id: providerId },
      select: { role: true },
    });

    if (!provider || provider.role !== Role.PROVIDER) {
      throw new ForbiddenException("Only providers can create listings");
    }

    const category = await this.prisma.category.findUnique({
      where: { id: dto.categoryId },
    });

    if (!category) {
      throw new BadRequestException("Category does not exist");
    }

    return this.prisma.serviceListing.create({
      data: {
  categoryId: dto.categoryId,
  title: dto.title,
  description: dto.description,
  price: dto.price,
  priceUnit: dto.priceUnit,
  location: dto.location,
  providerId,
  status: ListingStatus.ACTIVE,
},
      include: {
        category: true,
        provider: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    });
  }

  async findAll(query: ListListingsQueryDto) {
    const page = Math.max(1, Number(query.page) || 1);
    const limit = Math.min(50, Math.max(1, Number(query.limit) || 10));

    const where = {
      status: ListingStatus.ACTIVE,
      ...(query.categoryId
        ? { categoryId: Number(query.categoryId) }
        : {}),
      ...(query.location
        ? {
            location: {
              contains: query.location,
              mode: "insensitive" as const,
            },
          }
        : {}),
      ...(query.search
        ? {
            OR: [
              {
                title: {
                  contains: query.search,
                  mode: "insensitive" as const,
                },
              },
              {
                description: {
                  contains: query.search,
                  mode: "insensitive" as const,
                },
              },
            ],
          }
        : {}),
    };

    const [data, total] = await this.prisma.$transaction([
      this.prisma.serviceListing.findMany({
        where,
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { createdAt: "desc" },
        include: {
          category: true,
          provider: {
            select: {
              id: true,
              name: true,
            },
          },
        },
      }),
      this.prisma.serviceListing.count({ where }),
    ]);

    return {
      data,
      meta: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findOne(id: number) {
    const listing = await this.prisma.serviceListing.findFirst({
      where: {
        id,
        status: ListingStatus.ACTIVE,
      },
      include: {
        category: true,
        provider: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    });

    if (!listing) {
      throw new NotFoundException("Listing not found");
    }

    return listing;
  }

  async update(
    id: number,
    providerId: number,
    role: Role,
    dto: UpdateListingDto,
  ) {
    if (role !== Role.PROVIDER) {
      throw new ForbiddenException("Only providers can update listings");
    }

    const listing = await this.prisma.serviceListing.findUnique({
      where: { id },
    });

    if (!listing) {
      throw new NotFoundException("Listing not found");
    }

    if (listing.providerId !== providerId) {
      throw new ForbiddenException("You cannot update another provider's listing");
    }

    if (dto.categoryId !== undefined) {
      const category = await this.prisma.category.findUnique({
        where: { id: dto.categoryId },
      });

      if (!category) {
        throw new BadRequestException("Category does not exist");
      }
    }

    return this.prisma.serviceListing.update({
      where: { id },
      data: dto,
      include: {
        category: true,
        provider: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    });
  }

  async remove(id: number, providerId: number, role: Role) {
    if (role !== Role.PROVIDER) {
      throw new ForbiddenException("Only providers can delete listings");
    }

    const listing = await this.prisma.serviceListing.findUnique({
      where: { id },
    });

    if (!listing) {
      throw new NotFoundException("Listing not found");
    }

    if (listing.providerId !== providerId) {
      throw new ForbiddenException("You cannot delete another provider's listing");
    }

    return this.prisma.serviceListing.delete({
      where: { id },
    });
  }
}