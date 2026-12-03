import { apiFetch } from "../client";
import type { User, UserRoleUpdate } from "@/types/user";

export const getUsers = () => apiFetch<User[]>("/users");

export const getUser = (userId: string) =>
  apiFetch<User>(`/users/${encodeURIComponent(userId)}`);

export const updateUserRole = (userId: string, payload: UserRoleUpdate) =>
  apiFetch<User>(`/users/${encodeURIComponent(userId)}/role`, {
    method: "PUT",
    body: JSON.stringify(payload),
  });
