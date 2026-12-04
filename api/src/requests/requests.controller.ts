import {
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Body,
  Req,
  UseGuards,
} from "@nestjs/common";

import { Request } from "express";
import { RequestStatus, Role } from "../../generated/prisma/index.js";

import { JwtAuthGuard } from "../auth/jwt-auth.guard.js";
import { RolesGuard } from "../auth/roles.guard.js";
import { Roles } from "../auth/roles.decorator.js";

import { CreateRequestDto } from "./dto/create-request.dto.js";
import { RequestsService } from "./requests.service.js";

interface AuthenticatedRequest extends Request {
  user: {
    id: number;
    role: Role;
  };
}

@Controller("requests")
@UseGuards(JwtAuthGuard)
export class RequestsController {
  constructor(private readonly requestsService: RequestsService) {}

  @Post()
  @UseGuards(RolesGuard)
  @Roles(Role.CUSTOMER)
  create(
    @Req() request: AuthenticatedRequest,
    @Body() dto: CreateRequestDto,
  ) {
    return this.requestsService.create(request.user.id, dto);
  }

  @Get("mine")
  @UseGuards(RolesGuard)
  @Roles(Role.CUSTOMER)
  findMyRequests(@Req() request: AuthenticatedRequest) {
    return this.requestsService.findMyRequests(request.user.id);
  }

  @Get("incoming")
  @UseGuards(RolesGuard)
  @Roles(Role.PROVIDER)
  findIncomingRequests(@Req() request: AuthenticatedRequest) {
    return this.requestsService.findIncomingRequests(request.user.id);
  }

  @Get(":id")
  findOne(
    @Param("id", ParseIntPipe) id: number,
    @Req() request: AuthenticatedRequest,
  ) {
    return this.requestsService.findOne(
      id,
      request.user.id,
      request.user.role,
    );
  }

  @Patch(":id/accept")
  @UseGuards(RolesGuard)
  @Roles(Role.PROVIDER)
  accept(
    @Param("id", ParseIntPipe) id: number,
    @Req() request: AuthenticatedRequest,
  ) {
    return this.requestsService.changeStatus(
      id,
      request.user.id,
      request.user.role,
      RequestStatus.ACCEPTED,
    );
  }

  @Patch(":id/decline")
  @UseGuards(RolesGuard)
  @Roles(Role.PROVIDER)
  decline(
    @Param("id", ParseIntPipe) id: number,
    @Req() request: AuthenticatedRequest,
  ) {
    return this.requestsService.changeStatus(
      id,
      request.user.id,
      request.user.role,
      RequestStatus.DECLINED,
    );
  }

  @Patch(":id/complete")
  @UseGuards(RolesGuard)
  @Roles(Role.PROVIDER)
  complete(
    @Param("id", ParseIntPipe) id: number,
    @Req() request: AuthenticatedRequest,
  ) {
    return this.requestsService.changeStatus(
      id,
      request.user.id,
      request.user.role,
      RequestStatus.COMPLETED,
    );
  }

  @Patch(":id/cancel")
  @UseGuards(RolesGuard)
  @Roles(Role.CUSTOMER)
  cancel(
    @Param("id", ParseIntPipe) id: number,
    @Req() request: AuthenticatedRequest,
  ) {
    return this.requestsService.changeStatus(
      id,
      request.user.id,
      request.user.role,
      RequestStatus.CANCELLED,
    );
  }
}