import { NextRequest, NextResponse } from "next/server";
import { JoinRequestStatus, MomentStatus } from "@prisma/client";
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

  const joinRequest = await prisma.joinRequest.findUnique({
    where: {
      momentId_userId: {
        momentId,
        userId,
      },
    },
    include: {
      moment: {
        include: {
          joinRequests: true,
        },
      },
    },
  });

  if (!joinRequest) {
    return NextResponse.json({ error: "Participation not found" }, { status: 404 });
  }

  if (joinRequest.moment.creatorId === userId) {
    return NextResponse.json({ error: "Host cannot leave their own moment" }, { status: 400 });
  }

  const updated = await prisma.joinRequest.update({
    where: { id: joinRequest.id },
    data: { status: JoinRequestStatus.CANCELLED },
  });

  const acceptedAfterLeave = joinRequest.moment.joinRequests.filter(
    (item) => item.status === JoinRequestStatus.ACCEPTED && item.userId !== userId,
  ).length;

  if (acceptedAfterLeave < joinRequest.moment.maxParticipants) {
    await prisma.moment.update({
      where: { id: momentId },
      data: { status: MomentStatus.OPEN },
    });
  }

  return NextResponse.json({ joinRequest: updated });
}
