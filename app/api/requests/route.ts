import { NextRequest, NextResponse } from "next/server";
import { JoinRequestStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { getAuthUserId } from "@/lib/auth";

export async function GET(request: NextRequest) {
  const userId = await getAuthUserId(request);
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const [incoming, outgoing] = await Promise.all([
    prisma.joinRequest.findMany({
      where: {
        status: JoinRequestStatus.PENDING,
        moment: {
          creatorId: userId,
        },
      },
      orderBy: { createdAt: "desc" },
      include: {
        user: {
          select: {
            id: true,
            email: true,
            name: true,
          },
        },
        moment: {
          select: {
            id: true,
            title: true,
          },
        },
      },
    }),
    prisma.joinRequest.findMany({
      where: {
        userId,
        status: {
          in: [
            JoinRequestStatus.PENDING,
            JoinRequestStatus.ACCEPTED,
            JoinRequestStatus.REJECTED,
          ],
        },
      },
      orderBy: { createdAt: "desc" },
      include: {
        moment: {
          select: {
            id: true,
            title: true,
          },
        },
      },
    }),
  ]);

  return NextResponse.json({ incoming, outgoing });
}
