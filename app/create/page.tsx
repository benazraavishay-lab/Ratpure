"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { PrivateShell } from "@/components/private-shell";
import { useSessionStore } from "@/store/sessionStore";

export default function CreateMomentPage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { accessToken } = useSessionStore();
  const [form, setForm] = useState({
    title: "",
    description: "",
    city: "",
    location: "",
    dateTime: "",
    maxParticipants: "4",
    vibeTags: "coffee,walk",
  });

  const createMutation = useMutation({
    mutationFn: async () => {
      const response = await fetch("/api/createMoment", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
        },
        body: JSON.stringify({
          ...form,
          maxParticipants: Number(form.maxParticipants),
          vibeTags: form.vibeTags
            .split(",")
            .map((tag) => tag.trim())
            .filter(Boolean),
        }),
      });

      if (!response.ok) {
        const body = await response.json().catch(() => ({}));
        throw new Error(body.error || "Unable to create moment");
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["feed"] });
      router.push("/feed");
    },
  });

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    createMutation.mutate();
  };

  return (
    <PrivateShell>
      <header>
        <h1 className="text-2xl font-bold text-zinc-900">Create a moment</h1>
        <p className="mt-1 text-sm text-zinc-600">Invite people to meet in real life.</p>
      </header>

      <form onSubmit={handleSubmit} className="mt-4 space-y-3">
        {[
          { key: "title", label: "Title", type: "text" },
          { key: "description", label: "Description", type: "text" },
          { key: "city", label: "City", type: "text" },
          { key: "location", label: "Location", type: "text" },
          { key: "dateTime", label: "Date & time", type: "datetime-local" },
          { key: "maxParticipants", label: "Max participants", type: "number" },
          { key: "vibeTags", label: "Vibe tags (comma separated)", type: "text" },
        ].map((field) => (
          <div key={field.key} className="space-y-1">
            <label className="text-xs font-medium text-zinc-700">{field.label}</label>
            <input
              required={field.key !== "description"}
              type={field.type}
              value={form[field.key as keyof typeof form]}
              onChange={(e) =>
                setForm((prev) => ({
                  ...prev,
                  [field.key]: e.target.value,
                }))
              }
              className="w-full rounded-xl border border-zinc-300 bg-white px-3 py-2 text-sm outline-none focus:border-violet-500"
            />
          </div>
        ))}

        {createMutation.error ? (
          <p className="text-xs text-red-600">{(createMutation.error as Error).message}</p>
        ) : null}

        <button
          type="submit"
          disabled={createMutation.isPending}
          className="w-full rounded-xl bg-violet-600 px-4 py-2 text-sm font-medium text-white disabled:opacity-60"
        >
          {createMutation.isPending ? "Creating..." : "Create moment"}
        </button>
      </form>
    </PrivateShell>
  );
}
