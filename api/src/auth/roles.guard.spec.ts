import { Reflector } from "@nestjs/core";
import { Role } from "../../generated/prisma/index.js";
import { ExecutionContext } from "@nestjs/common";
import { RolesGuard } from "./roles.guard.js";

describe("RolesGuard", () => {
  it("should allow a user with the required role", () => {
    const reflector = {
      getAllAndOverride: vi.fn().mockReturnValue([Role.PROVIDER]),
    } as unknown as Reflector;

    const guard = new RolesGuard(reflector);

    const context = {
      getHandler: vi.fn(),
      getClass: vi.fn(),
      switchToHttp: () => ({
        getRequest: () => ({
          user: { role: Role.PROVIDER },
        }),
      }),
    } as unknown as ExecutionContext;

    expect(guard.canActivate(context)).toBe(true);
  });

  it("should reject a user with the wrong role", () => {
    const reflector = {
      getAllAndOverride: vi.fn().mockReturnValue([Role.PROVIDER]),
    } as unknown as Reflector;

    const guard = new RolesGuard(reflector);

    const context = {
      getHandler: vi.fn(),
      getClass: vi.fn(),
      switchToHttp: () => ({
        getRequest: () => ({
          user: { role: Role.CUSTOMER },
        }),
      }),
    } as unknown as ExecutionContext;

    expect(guard.canActivate(context)).toBe(false);
  });
});