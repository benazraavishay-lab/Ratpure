import { NextRequest, NextResponse } from "next/server";
import { JoinRequestStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { getAuthUserId } from "@/lib/auth";

export async function GET(request: NextRequest) {
  const userId = await getAuthUserId(request);
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const profile = await prisma.user.upsert({
    where: { id: userId },
    update: {},
    create: {
      id: userId,
      email: `user-${userId}@placeholder.local`,
    },
  });

  const [hostedCount, joinedCount] = await Promise.all([
    prisma.moment.count({ where: { creatorId: userId } }),
    prisma.joinRequest.count({
      where: {
        userId,
        status: JoinRequestStatus.ACCEPTED,
      },
    }),
  ]);

  return NextResponse.json({
    profile,
    stats: {
      hostedCount,
      joinedCount,
    },
  });
}

export async function PUT(request: NextRequest) {
  const userId = await getAuthUserId(request);
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const updated = await prisma.user.upsert({
    where: { id: userId },
    update: {
      name: body.name || null,
      age: body.age ? Number(body.age) : null,
      gender: body.gender || null,
      city: body.city || null,
      bio: body.bio || null,
      profilePhoto: body.profilePhoto || null,
    },
    create: {
      id: userId,
      email: `user-${userId}@placeholder.local`,
      name: body.name || null,
      age: body.age ? Number(body.age) : null,
      gender: body.gender || null,
      city: body.city || null,
      bio: body.bio || null,
      profilePhoto: body.profilePhoto || null,
    },
  });

  return NextResponse.json({ profile: updated });
}
