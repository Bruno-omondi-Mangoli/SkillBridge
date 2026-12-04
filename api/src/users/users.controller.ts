
import {
  Controller,
  Get,
  Req,
  UseGuards,
} from "@nestjs/common";
import type { Request } from "express";
import { Role } from "../../generated/prisma/index.js";
import { JwtAuthGuard } from "../auth/jwt-auth.guard.js";

interface AuthenticatedRequest extends Request {
  user: {
    id: number;
    email: string;
    name: string;
    role: Role;
  };
}

@Controller("users")
export class UsersController {
  @Get("me")
  @UseGuards(JwtAuthGuard)
  getProfile(@Req() request: AuthenticatedRequest) {
    return request.user;
  }
}
