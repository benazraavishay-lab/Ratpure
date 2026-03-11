export type RequestStatus = "PENDING" | "ACCEPTED" | "REJECTED" | "CANCELLED";
export type MomentStatus = "OPEN" | "FULL" | "COMPLETED" | "CANCELLED";
export type UserRole = "USER" | "ADMIN";

export interface SessionUser {
  id: string;
  email: string;
  role?: UserRole;
}

export interface UserProfile {
  id: string;
  email: string;
  role: UserRole;
  name: string | null;
  age: number | null;
  gender: string | null;
  city: string | null;
  bio: string | null;
  profilePhoto: string | null;
  reputationScore: number;
  createdAt: string;
}
