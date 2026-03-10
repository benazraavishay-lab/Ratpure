import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAuthUserId } from "@/lib/auth";

export async function GET(request: NextRequest) {
  const userId = await getAuthUserId(request);
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const moments = await prisma.moment.findMany({
    where: {
      dateTime: {
        gte: new Date(),
      },
    },
    orderBy: {
      dateTime: "asc",
    },
    include: {
      creator: {
        select: {
          name: true,
          email: true,
        },
      },
      joinRequests: {
        select: {
          status: true,
          userId: true,
        },
      },
    },
  });

  const payload = moments.map((moment) => {
    const acceptedCount = moment.joinRequests.filter((item) => item.status === "ACCEPTED").length;
    const viewerRequest = moment.joinRequests.find((item) => item.userId === userId);

    return {
      ...moment,
      participantCount: acceptedCount,
      viewerRequestStatus: viewerRequest?.status || null,
      joinRequests: undefined,
    };
  });

  return NextResponse.json({ moments: payload });
}
