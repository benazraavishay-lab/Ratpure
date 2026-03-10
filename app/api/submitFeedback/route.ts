import { NextRequest, NextResponse } from "next/server";
import { JoinRequestStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { getAuthUserId } from "@/lib/auth";

export async function POST(request: NextRequest) {
  const reviewerId = await getAuthUserId(request);
  if (!reviewerId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const { momentId, reviewedUserId, rating, comment } = body as {
    momentId: string;
    reviewedUserId: string;
    rating: number;
    comment?: string;
  };

  if (!momentId || !reviewedUserId || !rating) {
    return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
  }
  if (rating < 1 || rating > 5) {
    return NextResponse.json({ error: "Rating must be between 1 and 5" }, { status: 400 });
  }

  const moment = await prisma.moment.findUnique({
    where: { id: momentId },
    include: { joinRequests: true },
  });
  if (!moment) {
    return NextResponse.json({ error: "Moment not found" }, { status: 404 });
  }

  if (moment.dateTime > new Date()) {
    return NextResponse.json({ error: "Feedback is available after the moment date" }, { status: 400 });
  }

  const reviewerJoined = moment.joinRequests.some(
    (item) => item.userId === reviewerId && item.status === JoinRequestStatus.ACCEPTED,
  );
  const reviewedJoined = moment.joinRequests.some(
    (item) => item.userId === reviewedUserId && item.status === JoinRequestStatus.ACCEPTED,
  );

  if (!reviewerJoined || !reviewedJoined) {
    return NextResponse.json(
      { error: "Both users must be accepted participants in this moment" },
      { status: 400 },
    );
  }

  const feedback = await prisma.feedback.upsert({
    where: {
      momentId_reviewerId_reviewedUserId: {
        momentId,
        reviewerId,
        reviewedUserId,
      },
    },
    update: {
      rating,
      comment,
    },
    create: {
      momentId,
      reviewerId,
      reviewedUserId,
      rating,
      comment,
    },
  });

  const aggregate = await prisma.feedback.aggregate({
    where: { reviewedUserId },
    _avg: { rating: true },
  });

  await prisma.user.update({
    where: { id: reviewedUserId },
    data: {
      reputationScore: aggregate._avg.rating || 0,
    },
  });

  return NextResponse.json({ feedback });
}
