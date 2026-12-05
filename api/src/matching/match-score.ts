
export interface MatchScoreInput {
  serviceMatch: boolean;
  requestedLocation: string;
  providerLocation: string;
  serviceAreas: string[];
  hasAvailabilitySlots: boolean;
  availableOnRequestedDate: boolean;
  averageRating: number;
}

export interface MatchScoreBreakdown {
  service: number;
  location: number;
  availability: number;
  rating: number;
  total: number;
}

function normalizeLocation(location: string): string {
  return location.trim().toLowerCase();
}

function calculateLocationScore(
  requestedLocation: string,
  providerLocation: string,
  serviceAreas: string[],
): number {
  const requested = normalizeLocation(requestedLocation);
  const provider = normalizeLocation(providerLocation);

  const areas = serviceAreas.map(normalizeLocation);

  if (requested === provider || areas.includes(requested)) {
    return 30;
  }

  if (
    provider.includes(requested) ||
    requested.includes(provider) ||
    areas.some(
      (area) =>
        area.includes(requested) || requested.includes(area),
    )
  ) {
    return 20;
  }

  return 0;
}

export function calculateMatchScore(
  input: MatchScoreInput,
): MatchScoreBreakdown {
  const service = input.serviceMatch ? 40 : 0;

  const location = calculateLocationScore(
    input.requestedLocation,
    input.providerLocation,
    input.serviceAreas,
  );

  let availability = 0;

  if (!input.hasAvailabilitySlots) {
    // Availability is a stretch feature.
    // Providers without saved slots receive a neutral score.
    availability = 10;
  } else if (input.availableOnRequestedDate) {
    availability = 15;
  }

  const safeRating = Math.min(
    5,
    Math.max(0, input.averageRating),
  );

  const rating = Math.round((safeRating / 5) * 15);

  return {
    service,
    location,
    availability,
    rating,
    total: service + location + availability + rating,
  };
}
