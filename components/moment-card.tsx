"use client";

import { format } from "date-fns";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useSessionStore } from "@/store/sessionStore";

interface MomentCardProps {
  moment: {
    id: string;
    title: string;
    description: string | null;
    city: string;
    location: string;
    dateTime: string;
    maxParticipants: number;
    vibeTags: string[];
    creator: { name: string | null; email: string };
    participantCount: number;
    viewerRequestStatus: "PENDING" | "ACCEPTED" | "REJECTED" | "CANCELLED" | null;
  };
}

export function MomentCard({ moment }: MomentCardProps) {
  const queryClient = useQueryClient();
  const { accessToken } = useSessionStore();

  const joinMutation = useMutation({
    mutationFn: async () => {
      const response = await fetch("/api/joinMoment", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
        },
        body: JSON.stringify({ momentId: moment.id }),
      });

      if (!response.ok) {
        const body = await response.json().catch(() => ({}));
        throw new Error(body.error || "Unable to join this moment");
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["feed"] });
      queryClient.invalidateQueries({ queryKey: ["requests"] });
    },
  });

  const alreadyRequested =
    moment.viewerRequestStatus === "PENDING" || moment.viewerRequestStatus === "ACCEPTED";

  return (
    <article className="rounded-2xl border border-zinc-200 bg-white p-4 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="text-base font-semibold text-zinc-900">{moment.title}</h3>
          <p className="mt-1 text-xs text-zinc-600">
            Host: {moment.creator.name || moment.creator.email}
          </p>
        </div>
        <span className="rounded-full bg-violet-100 px-2 py-1 text-[10px] font-medium text-violet-700">
          {moment.vibeTags.join(" · ") || "moment"}
        </span>
      </div>

      <p className="mt-3 text-sm text-zinc-700">{moment.description || "No description yet."}</p>

      <div className="mt-4 space-y-1 text-xs text-zinc-600">
        <p>
          {moment.city} · {moment.location}
        </p>
        <p>{format(new Date(moment.dateTime), "EEE, MMM d · h:mm a")}</p>
        <p>
          {moment.participantCount} / {moment.maxParticipants} joined
        </p>
      </div>

      <button
        type="button"
        onClick={() => joinMutation.mutate()}
        disabled={joinMutation.isPending || alreadyRequested}
        className="mt-4 w-full rounded-xl bg-zinc-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-zinc-800 disabled:opacity-60"
      >
        {joinMutation.isPending
          ? "Joining..."
          : alreadyRequested
            ? moment.viewerRequestStatus === "ACCEPTED"
              ? "Joined"
              : "Requested"
            : "Join moment"}
      </button>
    </article>
  );
}
