export type RequestStatus = "PENDING" | "ACCEPTED" | "REJECTED" | "CANCELLED";
export type MomentStatus = "OPEN" | "FULL" | "COMPLETED" | "CANCELLED";

export interface SessionUser {
  id: string;
  email: string;
}

export interface UserProfile {
  id: string;
  email: string;
  name: string | null;
  age: number | null;
  gender: string | null;
  city: string | null;
  bio: string | null;
  profilePhoto: string | null;
  reputationScore: number;
  createdAt: string;
}
