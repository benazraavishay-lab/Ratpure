import { NextRequest, NextResponse } from "next/server";
import { JoinRequestStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { getAuthUserId } from "@/lib/auth";

export async function POST(request: NextRequest) {
  const userId = await getAuthUserId(request);
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const {
    title,
    description,
    city,
    location,
    dateTime,
    maxParticipants,
    vibeTags,
  } = body as {
    title: string;
    description?: string;
    city: string;
    location: string;
    dateTime: string;
    maxParticipants: number;
    vibeTags: string[];
  };

  if (!title || !city || !location || !dateTime || !maxParticipants) {
    return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
  }

  await prisma.user.upsert({
    where: { id: userId },
    update: {},
    create: {
      id: userId,
      email: `user-${userId}@placeholder.local`,
    },
  });

  const moment = await prisma.moment.create({
    data: {
      title,
      description,
      creatorId: userId,
      city,
      location,
      dateTime: new Date(dateTime),
      maxParticipants: Number(maxParticipants),
      vibeTags: vibeTags || [],
      joinRequests: {
        create: {
          userId,
          status: JoinRequestStatus.ACCEPTED,
        },
      },
    },
  });

  return NextResponse.json({ moment });
}
