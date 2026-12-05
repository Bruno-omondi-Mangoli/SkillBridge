
import {
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Post,
  Body,
  Req,
  UseGuards,
} from "@nestjs/common";

import type { Request } from "express";
import { Role } from "../../generated/prisma/index.js";

import { JwtAuthGuard } from "../auth/jwt-auth.guard.js";
import { RolesGuard } from "../auth/roles.guard.js";
import { Roles } from "../auth/roles.decorator.js";

import { CreateReviewDto } from "./dto/create-review.dto.js";
import { ReviewsService } from "./reviews.service.js";

interface AuthenticatedRequest extends Request {
  user: {
    id: number;
    role: Role;
  };
}

@Controller("reviews")
export class ReviewsController {
  constructor(
    private readonly reviewsService: ReviewsService,
  ) {}

  @Post("requests/:requestId")
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.CUSTOMER)
  create(
    @Param("requestId", ParseIntPipe) requestId: number,
    @Req() request: AuthenticatedRequest,
    @Body() dto: CreateReviewDto,
  ) {
    return this.reviewsService.create(
      requestId,
      request.user.id,
      dto,
    );
  }

  @Get("providers/:providerId")
  findProviderReviews(
    @Param("providerId", ParseIntPipe) providerId: number,
  ) {
    return this.reviewsService.findProviderReviews(providerId);
  }
}
