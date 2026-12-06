
import api from "./api";
import type {
  AdminListing,
  AdminUser,
  AdminUserUpdate,
} from "../types/admin";

export async function getAdminUsers(): Promise<AdminUser[]> {
  const response = await api.get<AdminUser[]>("/admin/users");
  return response.data;
}

export async function suspendUser(
  id: number,
): Promise<AdminUserUpdate> {
  const response = await api.patch<AdminUserUpdate>(
    `/admin/users/${id}/suspend`,
  );
  return response.data;
}

export async function activateUser(
  id: number,
): Promise<AdminUserUpdate> {
  const response = await api.patch<AdminUserUpdate>(
    `/admin/users/${id}/activate`,
  );
  return response.data;
}

export async function getAdminListings(): Promise<AdminListing[]> {
  const response = await api.get<AdminListing[]>("/admin/listings");
  return response.data;
}

export async function hideListing(id: number): Promise<void> {
  await api.patch(`/admin/listings/${id}/hide`);
}

export async function restoreListing(id: number): Promise<void> {
  await api.patch(`/admin/listings/${id}/restore`);
}
