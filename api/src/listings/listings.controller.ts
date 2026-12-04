
import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
  Req,
  UseGuards,
} from "@nestjs/common";
import { Request } from "express";
import { Role } from "../../generated/prisma/index.js";
import { JwtAuthGuard } from "../auth/jwt-auth.guard.js";
import { RolesGuard } from "../auth/roles.guard.js";
import { Roles } from "../auth/roles.decorator.js";
import { CreateListingDto } from "./dto/create-listing.dto.js";
import { UpdateListingDto } from "./dto/update-listing.dto.js";
import { ListListingsQueryDto } from "./dto/list-listings-query.dto.js";
import { ListingsService } from "./listings.service.js";

interface AuthenticatedRequest extends Request {
  user: {
    id: number;
    role: Role;
  };
}

@Controller("listings")
export class ListingsController {
  constructor(private readonly listingsService: ListingsService) {}

  @Get()
  findAll(@Query() query: ListListingsQueryDto) {
    return this.listingsService.findAll(query);
  }

  @Get(":id")
  findOne(@Param("id", ParseIntPipe) id: number) {
    return this.listingsService.findOne(id);
  }

  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.PROVIDER)
  create(
    @Req() request: AuthenticatedRequest,
    @Body() dto: CreateListingDto,
  ) {
    return this.listingsService.create(request.user.id, dto);
  }

  @Patch(":id")
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.PROVIDER)
  update(
    @Param("id", ParseIntPipe) id: number,
    @Req() request: AuthenticatedRequest,
    @Body() dto: UpdateListingDto,
  ) {
    return this.listingsService.update(
      id,
      request.user.id,
      request.user.role,
      dto,
    );
  }

  @Delete(":id")
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.PROVIDER)
  remove(
    @Param("id", ParseIntPipe) id: number,
    @Req() request: AuthenticatedRequest,
  ) {
    return this.listingsService.remove(
      id,
      request.user.id,
      request.user.role,
    );
  }
}
