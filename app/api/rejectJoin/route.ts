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
  const joinRequestId = body.joinRequestId as string;
  if (!joinRequestId) {
    return NextResponse.json({ error: "joinRequestId is required" }, { status: 400 });
  }

  const joinRequest = await prisma.joinRequest.findUnique({
    where: { id: joinRequestId },
    include: { moment: true },
  });

  if (!joinRequest) {
    return NextResponse.json({ error: "Join request not found" }, { status: 404 });
  }

  if (joinRequest.moment.creatorId !== userId) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const updated = await prisma.joinRequest.update({
    where: { id: joinRequestId },
    data: { status: JoinRequestStatus.REJECTED },
  });

  return NextResponse.json({ joinRequest: updated });
}
