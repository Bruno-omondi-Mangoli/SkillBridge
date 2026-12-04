
import { Module } from "@nestjs/common";
import { AuthModule } from "../auth/auth.module.js";
import { JwtAuthGuard } from "../auth/jwt-auth.guard.js";
import { RolesGuard } from "../auth/roles.guard.js";
import { ListingsController } from "./listings.controller.js";
import { ListingsService } from "./listings.service.js";

@Module({
  imports: [AuthModule],
  controllers: [ListingsController],
  providers: [ListingsService, JwtAuthGuard, RolesGuard],
})
export class ListingsModule {}
