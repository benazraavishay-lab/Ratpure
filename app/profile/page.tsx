"use client";

import Image from "next/image";
import { FormEvent, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { PrivateShell } from "@/components/private-shell";
import { ProfileForm } from "@/components/profile-form";
import { useSessionStore } from "@/store/sessionStore";
import { supabase } from "@/lib/supabaseClient";

export default function ProfilePage() {
  const queryClient = useQueryClient();
  const { accessToken, clearSession } = useSessionStore();
  const [feedbackForm, setFeedbackForm] = useState({
    momentId: "",
    reviewedUserId: "",
    rating: "5",
    comment: "",
  });

  const { data, isLoading } = useQuery({
    queryKey: ["profile"],
    queryFn: async () => {
      const response = await fetch("/api/profile", {
        headers: {
          ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
        },
      });
      if (!response.ok) {
        throw new Error("Unable to load profile");
      }
      return response.json();
    },
  });

  const feedbackMutation = useMutation({
    mutationFn: async () => {
      const response = await fetch("/api/submitFeedback", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
        },
        body: JSON.stringify({
          ...feedbackForm,
          rating: Number(feedbackForm.rating),
        }),
      });
      if (!response.ok) {
        const payload = await response.json().catch(() => ({}));
        throw new Error(payload.error || "Unable to submit feedback");
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["profile"] });
      setFeedbackForm({
        momentId: "",
        reviewedUserId: "",
        rating: "5",
        comment: "",
      });
    },
  });

  const onLogout = async () => {
    await supabase.auth.signOut();
    clearSession();
    window.location.href = "/login";
  };

  const handleFeedback = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    feedbackMutation.mutate();
  };

  return (
    <PrivateShell>
      <header className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-zinc-900">Profile</h1>
        <button onClick={onLogout} className="text-xs font-medium text-violet-700">
          Logout
        </button>
      </header>

      {isLoading ? <p className="mt-3 text-sm text-zinc-600">Loading profile...</p> : null}

      <section className="mt-4 rounded-2xl border border-zinc-200 bg-white p-4">
        {data?.profile?.profilePhoto ? (
          <Image
            src={data.profile.profilePhoto}
            alt={data.profile.name || "Profile photo"}
            width={64}
            height={64}
            unoptimized
            className="h-16 w-16 rounded-full object-cover"
          />
        ) : (
          <div className="h-16 w-16 rounded-full bg-zinc-200" />
        )}
        <h2 className="mt-3 text-lg font-semibold text-zinc-900">
          {data?.profile?.name || data?.profile?.email}
        </h2>
        {data?.profile?.role === "ADMIN" ? (
          <p className="mt-1 inline-block rounded-full bg-violet-100 px-2 py-1 text-[10px] font-semibold text-violet-700">
            ADMIN
          </p>
        ) : null}
        <p className="text-sm text-zinc-600">{data?.profile?.bio || "Add your bio."}</p>
        <p className="mt-2 text-xs font-medium text-violet-700">
          Reputation: {data?.profile?.reputationScore ?? 0}
        </p>

        <div className="mt-3 grid grid-cols-2 gap-2 text-xs">
          <div className="rounded-lg bg-zinc-100 p-2 text-center">
            Hosted: {data?.stats?.hostedCount ?? 0}
          </div>
          <div className="rounded-lg bg-zinc-100 p-2 text-center">
            Joined: {data?.stats?.joinedCount ?? 0}
          </div>
        </div>
      </section>

      <section className="mt-4">
        <ProfileForm profile={data?.profile ?? null} />
      </section>

      <section className="mt-4 rounded-2xl border border-zinc-200 bg-white p-4">
        <h3 className="text-sm font-semibold text-zinc-900">Submit post-moment feedback</h3>
        <p className="mt-1 text-xs text-zinc-600">
          Submit after a moment has passed to update reputation.
        </p>
        <form onSubmit={handleFeedback} className="mt-3 space-y-2">
          <input
            required
            value={feedbackForm.momentId}
            onChange={(e) => setFeedbackForm((prev) => ({ ...prev, momentId: e.target.value }))}
            placeholder="Moment ID"
            className="w-full rounded-xl border border-zinc-300 px-3 py-2 text-sm"
          />
          <input
            required
            value={feedbackForm.reviewedUserId}
            onChange={(e) =>
              setFeedbackForm((prev) => ({ ...prev, reviewedUserId: e.target.value }))
            }
            placeholder="Reviewed User ID"
            className="w-full rounded-xl border border-zinc-300 px-3 py-2 text-sm"
          />
          <input
            type="number"
            min={1}
            max={5}
            required
            value={feedbackForm.rating}
            onChange={(e) => setFeedbackForm((prev) => ({ ...prev, rating: e.target.value }))}
            placeholder="Rating (1-5)"
            className="w-full rounded-xl border border-zinc-300 px-3 py-2 text-sm"
          />
          <textarea
            value={feedbackForm.comment}
            onChange={(e) => setFeedbackForm((prev) => ({ ...prev, comment: e.target.value }))}
            placeholder="Comment"
            rows={3}
            className="w-full rounded-xl border border-zinc-300 px-3 py-2 text-sm"
          />
          <button
            type="submit"
            disabled={feedbackMutation.isPending}
            className="w-full rounded-xl bg-zinc-900 px-4 py-2 text-sm font-medium text-white disabled:opacity-60"
          >
            {feedbackMutation.isPending ? "Submitting..." : "Submit feedback"}
          </button>
        </form>
      </section>
    </PrivateShell>
  );
}
