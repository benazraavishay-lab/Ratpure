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
  const momentId = body.momentId as string;
  if (!momentId) {
    return NextResponse.json({ error: "momentId is required" }, { status: 400 });
  }

  const moment = await prisma.moment.findUnique({
    where: { id: momentId },
    include: {
      joinRequests: true,
    },
  });
  if (!moment) {
    return NextResponse.json({ error: "Moment not found" }, { status: 404 });
  }

  const acceptedCount = moment.joinRequests.filter((item) => item.status === "ACCEPTED").length;
  if (acceptedCount >= moment.maxParticipants) {
    return NextResponse.json({ error: "Moment is full" }, { status: 400 });
  }

  await prisma.user.upsert({
    where: { id: userId },
    update: {},
    create: {
      id: userId,
      email: `user-${userId}@placeholder.local`,
    },
  });

  const joinRequest = await prisma.joinRequest.upsert({
    where: {
      momentId_userId: {
        momentId,
        userId,
      },
    },
    update: {
      status: JoinRequestStatus.PENDING,
    },
    create: {
      momentId,
      userId,
      status: JoinRequestStatus.PENDING,
    },
  });

  return NextResponse.json({ joinRequest });
}
