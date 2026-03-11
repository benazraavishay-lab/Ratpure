"use client";

import { FormEvent, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useSessionStore } from "@/store/sessionStore";
import { UserProfile } from "@/types";

interface ProfileFormProps {
  profile: UserProfile | null;
}

export function ProfileForm({ profile }: ProfileFormProps) {
  const queryClient = useQueryClient();
  const { accessToken } = useSessionStore();
  const [form, setForm] = useState({
    name: profile?.name || "",
    age: profile?.age?.toString() || "",
    gender: profile?.gender || "",
    city: profile?.city || "",
    bio: profile?.bio || "",
    profilePhoto: profile?.profilePhoto || "",
  });

  const saveMutation = useMutation({
    mutationFn: async () => {
      const response = await fetch("/api/profile", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
        },
        body: JSON.stringify({
          ...form,
          age: form.age ? Number(form.age) : null,
        }),
      });

      if (!response.ok) {
        const body = await response.json().catch(() => ({}));
        throw new Error(body.error || "Unable to save profile");
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["profile"] });
    },
  });

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    saveMutation.mutate();
  };

  const handlePhotoUpload = (file: File | null) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => {
      const result = typeof reader.result === "string" ? reader.result : "";
      setForm((prev) => ({ ...prev, profilePhoto: result }));
    };
    reader.readAsDataURL(file);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-3 rounded-2xl border border-zinc-200 bg-white p-4">
      {[
        { key: "name", label: "Name", type: "text" },
        { key: "age", label: "Age", type: "number" },
        { key: "gender", label: "Gender", type: "text" },
        { key: "city", label: "City", type: "text" },
        { key: "profilePhoto", label: "Profile Photo URL", type: "url" },
      ].map((field) => (
        <div key={field.key} className="space-y-1">
          <label className="text-xs font-medium text-zinc-700">{field.label}</label>
          <input
            type={field.type}
            value={form[field.key as keyof typeof form]}
            onChange={(e) => setForm((prev) => ({ ...prev, [field.key]: e.target.value }))}
            className="w-full rounded-xl border border-zinc-300 px-3 py-2 text-sm outline-none focus:border-violet-500"
          />
        </div>
      ))}

      <div className="space-y-1">
        <label className="text-xs font-medium text-zinc-700">Upload profile photo</label>
        <input
          type="file"
          accept="image/*"
          onChange={(e) => handlePhotoUpload(e.target.files?.[0] || null)}
          className="w-full rounded-xl border border-zinc-300 px-3 py-2 text-sm outline-none focus:border-violet-500"
        />
      </div>

      <div className="space-y-1">
        <label className="text-xs font-medium text-zinc-700">Bio</label>
        <textarea
          rows={3}
          value={form.bio}
          onChange={(e) => setForm((prev) => ({ ...prev, bio: e.target.value }))}
          className="w-full rounded-xl border border-zinc-300 px-3 py-2 text-sm outline-none focus:border-violet-500"
        />
      </div>

      <button
        type="submit"
        disabled={saveMutation.isPending}
        className="w-full rounded-xl bg-violet-600 px-4 py-2 text-sm font-medium text-white disabled:opacity-60"
      >
        {saveMutation.isPending ? "Saving..." : "Save profile"}
      </button>
    </form>
  );
}
