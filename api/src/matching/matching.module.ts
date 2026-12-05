
import { Module } from "@nestjs/common";

import { PrismaModule } from "../prisma/prisma.module.js";
import { JwtAuthGuard } from "../auth/jwt-auth.guard.js";
import { RolesGuard } from "../auth/roles.guard.js";

import { MatchingController } from "./matching.controller.js";
import { MatchingService } from "./matching.service.js";

@Module({
  imports: [PrismaModule],
  controllers: [MatchingController],
  providers: [
    MatchingService,
    JwtAuthGuard,
    RolesGuard,
  ],
  exports: [MatchingService],
})
export class MatchingModule {}
