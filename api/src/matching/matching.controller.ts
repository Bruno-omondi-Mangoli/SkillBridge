
import {
  Controller,
  Get,
  ParseIntPipe,
  Query,
  UseGuards,
} from "@nestjs/common";

import { Role } from "../../generated/prisma/index.js";

import { JwtAuthGuard } from "../auth/jwt-auth.guard.js";
import { RolesGuard } from "../auth/roles.guard.js";
import { Roles } from "../auth/roles.decorator.js";

import { MatchingService } from "./matching.service.js";

@Controller("matches")
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.CUSTOMER)
export class MatchingController {
  constructor(
    private readonly matchingService: MatchingService,
  ) {}

  @Get()
  findMatches(
    @Query("categoryId", ParseIntPipe) categoryId: number,
    @Query("location") location: string,
    @Query("date") date: string,
  ) {
    return this.matchingService.findMatches(
      categoryId,
      location,
      date,
    );
  }
}
