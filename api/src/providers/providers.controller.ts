
import {
  Body,
  Controller,
  ForbiddenException,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Req,
  UseGuards,
} from "@nestjs/common";
import type { Request } from "express";
import { Role } from "../../generated/prisma/index.js";
import { JwtAuthGuard } from "../auth/jwt-auth.guard.js";
import { CreateProviderProfileDto } from "./dto/create-provider-profile.dto.js";
import { UpdateProviderProfileDto } from "./dto/update-provider-profile.dto.js";
import { ProvidersService } from "./providers.service.js";

interface AuthenticatedRequest extends Request {
  user: {
    id: number;
    email: string;
    name: string;
    role: Role;
  };
}

@Controller("providers")
export class ProvidersController {
  constructor(
    private readonly providersService: ProvidersService,
  ) {}

  private checkProviderRole(request: AuthenticatedRequest) {
    if (request.user.role !== Role.PROVIDER) {
      throw new ForbiddenException(
        "Only providers can manage provider profiles",
      );
    }
  }

  @Get("me/profile")
  @UseGuards(JwtAuthGuard)
  getMyProfile(@Req() request: AuthenticatedRequest) {
    this.checkProviderRole(request);

    return this.providersService.getMyProfile(request.user.id);
  }

  @Post("me/profile")
  @UseGuards(JwtAuthGuard)
  createProfile(
    @Req() request: AuthenticatedRequest,
    @Body() dto: CreateProviderProfileDto,
  ) {
    this.checkProviderRole(request);

    return this.providersService.createProfile(
      request.user.id,
      dto,
    );
  }

  @Patch("me/profile")
  @UseGuards(JwtAuthGuard)
  updateProfile(
    @Req() request: AuthenticatedRequest,
    @Body() dto: UpdateProviderProfileDto,
  ) {
    this.checkProviderRole(request);

    return this.providersService.updateProfile(
      request.user.id,
      dto,
    );
  }

  @Get(":id/profile")
  getPublicProfile(
    @Param("id", ParseIntPipe) id: number,
  ) {
    return this.providersService.getPublicProfile(id);
  }
}
