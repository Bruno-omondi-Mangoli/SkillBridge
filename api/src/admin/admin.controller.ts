
import {
  Controller,
  Get,
  Patch,
  Param,
  ParseIntPipe,
  Req,
  UseGuards,
} from "@nestjs/common";
import { Role } from "../../generated/prisma/index.js";
import { JwtAuthGuard } from "../auth/jwt-auth.guard.js";
import { Roles } from "../auth/roles.decorator.js";
import { RolesGuard } from "../auth/roles.guard.js";
import { AdminService } from "./admin.service.js";

interface AdminRequest {
  user: {
    id: number;
  };
}

@Controller("admin")
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.ADMIN)
export class AdminController {
  constructor(private readonly adminService: AdminService) {}

  @Get("users")
  findAllUsers() {
    return this.adminService.findAllUsers();
  }

  @Patch("users/:id/suspend")
  suspendUser(
    @Param("id", ParseIntPipe) id: number,
    @Req() request: AdminRequest,
  ) {
    return this.adminService.suspendUser(id, request.user.id);
  }

  @Patch("users/:id/activate")
  activateUser(@Param("id", ParseIntPipe) id: number) {
    return this.adminService.activateUser(id);
  }

  @Get("listings")
  findAllListings() {
    return this.adminService.findAllListings();
  }

  @Patch("listings/:id/hide")
  hideListing(@Param("id", ParseIntPipe) id: number) {
    return this.adminService.hideListing(id);
  }

  @Patch("listings/:id/restore")
  restoreListing(@Param("id", ParseIntPipe) id: number) {
    return this.adminService.restoreListing(id);
  }
}
