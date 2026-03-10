"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { PrivateShell } from "@/components/private-shell";
import { useSessionStore } from "@/store/sessionStore";

interface IncomingRequest {
  id: string;
  moment: { id: string; title: string };
  user: { id: string; email: string; name: string | null };
}

interface OutgoingRequest {
  id: string;
  momentId: string;
  status: "PENDING" | "ACCEPTED" | "REJECTED";
  moment: { id: string; title: string };
}

interface RequestsResponse {
  incoming: IncomingRequest[];
  outgoing: OutgoingRequest[];
}

export default function RequestsPage() {
  const queryClient = useQueryClient();
  const { accessToken } = useSessionStore();

  const { data, isLoading, error } = useQuery<RequestsResponse>({
    queryKey: ["requests"],
    queryFn: async () => {
      const response = await fetch("/api/requests", {
        headers: {
          ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
        },
      });
      if (!response.ok) throw new Error("Unable to load requests");
      return response.json() as Promise<RequestsResponse>;
    },
  });

  const actionMutation = useMutation({
    mutationFn: async ({
      endpoint,
      body,
    }: {
      endpoint: "/api/acceptJoin" | "/api/rejectJoin" | "/api/leaveMoment";
      body: Record<string, string>;
    }) => {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
        },
        body: JSON.stringify(body),
      });

      if (!response.ok) {
        const payload = await response.json().catch(() => ({}));
        throw new Error(payload.error || "Action failed");
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["requests"] });
      queryClient.invalidateQueries({ queryKey: ["feed"] });
    },
  });

  return (
    <PrivateShell>
      <header>
        <h1 className="text-2xl font-bold text-zinc-900">Requests</h1>
        <p className="mt-1 text-sm text-zinc-600">Manage incoming and outgoing join requests.</p>
      </header>

      {isLoading ? <p className="mt-4 text-sm text-zinc-600">Loading requests...</p> : null}
      {error ? <p className="mt-4 text-sm text-red-600">Failed to load requests.</p> : null}

      <section className="mt-5">
        <h2 className="text-sm font-semibold text-zinc-800">Incoming (host)</h2>
        <div className="mt-2 space-y-2">
          {data?.incoming?.length ? (
            data.incoming.map((request) => (
              <div key={request.id} className="rounded-2xl border border-zinc-200 bg-white p-3">
                <p className="text-sm font-medium text-zinc-900">{request.moment.title}</p>
                <p className="text-xs text-zinc-600">{request.user.name || request.user.email}</p>
                <div className="mt-2 flex gap-2">
                  <button
                    onClick={() =>
                      actionMutation.mutate({
                        endpoint: "/api/acceptJoin",
                        body: { joinRequestId: request.id },
                      })
                    }
                    className="rounded-lg bg-violet-600 px-3 py-1 text-xs font-medium text-white"
                  >
                    Accept
                  </button>
                  <button
                    onClick={() =>
                      actionMutation.mutate({
                        endpoint: "/api/rejectJoin",
                        body: { joinRequestId: request.id },
                      })
                    }
                    className="rounded-lg bg-zinc-200 px-3 py-1 text-xs font-medium text-zinc-800"
                  >
                    Reject
                  </button>
                </div>
              </div>
            ))
          ) : (
            <p className="rounded-2xl border border-dashed border-zinc-300 p-3 text-sm text-zinc-600">
              No incoming requests.
            </p>
          )}
        </div>
      </section>

      <section className="mt-5">
        <h2 className="text-sm font-semibold text-zinc-800">My requests</h2>
        <div className="mt-2 space-y-2">
          {data?.outgoing?.length ? (
            data.outgoing.map((request) => (
              <div key={request.id} className="rounded-2xl border border-zinc-200 bg-white p-3">
                <p className="text-sm font-medium text-zinc-900">{request.moment.title}</p>
                <p className="text-xs text-zinc-600">Status: {request.status.toLowerCase()}</p>
                {request.status === "ACCEPTED" ? (
                  <button
                    onClick={() =>
                      actionMutation.mutate({
                        endpoint: "/api/leaveMoment",
                        body: { momentId: request.momentId },
                      })
                    }
                    className="mt-2 rounded-lg bg-zinc-200 px-3 py-1 text-xs font-medium text-zinc-800"
                  >
                    Leave moment
                  </button>
                ) : null}
              </div>
            ))
          ) : (
            <p className="rounded-2xl border border-dashed border-zinc-300 p-3 text-sm text-zinc-600">
              No requests yet.
            </p>
          )}
        </div>
      </section>
    </PrivateShell>
  );
}
