
import { describe, expect, it } from "vitest";
import { isValidRequestStatusTransition } from "./request-status.rules.js";

describe("Request status rules", () => {
  it("should allow PENDING to become ACCEPTED", () => {
    expect(
      isValidRequestStatusTransition("PENDING", "ACCEPTED"),
    ).toBe(true);
  });

  it("should allow PENDING to become DECLINED", () => {
    expect(
      isValidRequestStatusTransition("PENDING", "DECLINED"),
    ).toBe(true);
  });

  it("should allow PENDING to become CANCELLED", () => {
    expect(
      isValidRequestStatusTransition("PENDING", "CANCELLED"),
    ).toBe(true);
  });

  it("should allow ACCEPTED to become COMPLETED", () => {
    expect(
      isValidRequestStatusTransition("ACCEPTED", "COMPLETED"),
    ).toBe(true);
  });

  it("should reject PENDING to COMPLETED", () => {
    expect(
      isValidRequestStatusTransition("PENDING", "COMPLETED"),
    ).toBe(false);
  });

  it("should reject changing a DECLINED request", () => {
    expect(
      isValidRequestStatusTransition("DECLINED", "ACCEPTED"),
    ).toBe(false);
  });

  it("should reject changing a COMPLETED request", () => {
    expect(
      isValidRequestStatusTransition("COMPLETED", "CANCELLED"),
    ).toBe(false);
  });

  it("should reject an unknown status", () => {
    expect(
      isValidRequestStatusTransition("UNKNOWN", "ACCEPTED"),
    ).toBe(false);
  });
});
