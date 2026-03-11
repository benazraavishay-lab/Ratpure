"use client";

import { useQuery } from "@tanstack/react-query";
import { PrivateShell } from "@/components/private-shell";
import { MomentCard } from "@/components/moment-card";
import { useSessionStore } from "@/store/sessionStore";

interface FeedMoment {
  id: string;
  title: string;
  description: string | null;
  city: string;
  location: string;
  dateTime: string;
  maxParticipants: number;
  vibeTags: string[];
  participantCount: number;
  viewerRequestStatus: "PENDING" | "ACCEPTED" | "REJECTED" | "CANCELLED" | null;
  creator: { name: string | null; email: string };
}

interface FeedResponse {
  moments: FeedMoment[];
}

export default function FeedPage() {
  const { accessToken } = useSessionStore();

  const { data, isLoading, error } = useQuery<FeedResponse>({
    queryKey: ["feed"],
    queryFn: async () => {
      const response = await fetch("/api/feed", {
        headers: {
          ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
        },
      });

      if (!response.ok) {
        throw new Error("Unable to load moments");
      }
      return response.json() as Promise<FeedResponse>;
    },
  });

  return (
    <PrivateShell>
      <header>
        <h1 className="text-2xl font-bold text-zinc-900">Upcoming moments</h1>
        <p className="mt-1 text-sm text-zinc-600">Turn intentions into real-life meetings.</p>
      </header>

      <section className="mt-4 space-y-3">
        {isLoading ? <p className="text-sm text-zinc-600">Loading feed...</p> : null}
        {error ? <p className="text-sm text-red-600">Failed to load feed.</p> : null}
        {!isLoading && !error && data?.moments?.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-zinc-300 p-4 text-sm text-zinc-600">
            No moments yet. Create the first one.
          </p>
        ) : null}
        {data?.moments?.map((moment) => <MomentCard key={moment.id} moment={moment} />)}
      </section>
    </PrivateShell>
  );
}
