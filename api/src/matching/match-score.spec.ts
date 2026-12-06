
import { describe, expect, it } from "vitest";
import { calculateMatchScore } from "./match-score.js";

describe("calculateMatchScore", () => {
  const baseInput = {
    serviceMatch: true,
    requestedLocation: "Nakuru",
    providerLocation: "Nakuru",
    serviceAreas: [],
    hasAvailabilitySlots: true,
    availableOnRequestedDate: true,
    averageRating: 5,
  };

  it("returns 100 for a perfect match", () => {
    const result = calculateMatchScore(baseInput);

    expect(result).toEqual({
      service: 40,
      location: 30,
      availability: 15,
      rating: 15,
      total: 100,
    });
  });

  it("gives zero service points when the service does not match", () => {
    const result = calculateMatchScore({
      ...baseInput,
      serviceMatch: false,
    });

    expect(result.service).toBe(0);
    expect(result.total).toBe(60);
  });

  it("recognises a provider service area", () => {
    const result = calculateMatchScore({
      ...baseInput,
      requestedLocation: "Nakuru",
      providerLocation: "Naivasha",
      serviceAreas: ["Nakuru", "Gilgil"],
    });

    expect(result.location).toBe(30);
  });

  it("gives a partial location score for a broader location match", () => {
    const result = calculateMatchScore({
      ...baseInput,
      requestedLocation: "Nakuru",
      providerLocation: "Nakuru Town",
      serviceAreas: [],
    });

    expect(result.location).toBe(20);
  });

  it("gives a partial location score for a broader service-area match", () => {
    const result = calculateMatchScore({
      ...baseInput,
      requestedLocation: "Nakuru",
      providerLocation: "Mombasa",
      serviceAreas: ["Nakuru County"],
    });

    expect(result.location).toBe(20);
  });

  it("gives no location points when locations do not match", () => {
    const result = calculateMatchScore({
      ...baseInput,
      requestedLocation: "Nakuru",
      providerLocation: "Mombasa",
      serviceAreas: [],
    });

    expect(result.location).toBe(0);
  });

  it("uses a neutral availability score when no slots exist", () => {
    const result = calculateMatchScore({
      ...baseInput,
      hasAvailabilitySlots: false,
      availableOnRequestedDate: false,
    });

    expect(result.availability).toBe(10);
  });

  it("gives zero availability points when saved slots do not match", () => {
    const result = calculateMatchScore({
      ...baseInput,
      hasAvailabilitySlots: true,
      availableOnRequestedDate: false,
    });

    expect(result.availability).toBe(0);
  });

  it("calculates rating points proportionally", () => {
    const result = calculateMatchScore({
      ...baseInput,
      averageRating: 3,
    });

    expect(result.rating).toBe(9);
  });

  it("does not allow a rating above five to increase the score", () => {
    const result = calculateMatchScore({
      ...baseInput,
      averageRating: 8,
    });

    expect(result.rating).toBe(15);
    expect(result.total).toBe(100);
  });

  it("does not allow a negative rating to reduce the score below zero", () => {
    const result = calculateMatchScore({
      ...baseInput,
      averageRating: -2,
    });

    expect(result.rating).toBe(0);
  });
});
