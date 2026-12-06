import type { ServiceListing } from "./listings";

export type UserStatus = "ACTIVE" | "SUSPENDED";

export interface AdminUser {
  id: number;
  name: string;
  email: string;
  role: "CUSTOMER" | "PROVIDER" | "ADMIN";
  status: UserStatus;
  createdAt: string;
}

export interface AdminUserUpdate {
  id: number;
  name: string;
  email: string;
  role: "CUSTOMER" | "PROVIDER" | "ADMIN";
  status: UserStatus;
}

export interface AdminListing
  extends Omit<ServiceListing, "category" | "provider"> {
  category: {
    id: number;
    name: string;
  };
  provider: {
    id: number;
    name: string;
    email: string;
  };
}
