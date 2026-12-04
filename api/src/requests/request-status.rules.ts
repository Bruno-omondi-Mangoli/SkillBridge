const ALLOWED_TRANSITIONS: Record<string, readonly string[]> = {
  PENDING: ["ACCEPTED", "DECLINED", "CANCELLED"],
  ACCEPTED: ["COMPLETED"],
  DECLINED: [],
  COMPLETED: [],
  CANCELLED: [],
};

export function isValidRequestStatusTransition(
  currentStatus: string,
  nextStatus: string,
): boolean {
  const allowedStatuses = ALLOWED_TRANSITIONS[currentStatus];

  if (!allowedStatuses) {
    return false;
  }

  return allowedStatuses.includes(nextStatus);
}