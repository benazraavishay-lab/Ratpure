import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { supabaseServer } from "@/lib/supabaseServer";

export async function POST(request: NextRequest) {
  const authHeader = request.headers.get("authorization");
  const token = authHeader?.replace("Bearer ", "");

  if (!token) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { data, error } = await supabaseServer.auth.getUser(token);
  if (error || !data.user) {
    return NextResponse.json({ error: "Invalid session" }, { status: 401 });
  }

  const body = await request.json().catch(() => ({}));
  const name = typeof body.name === "string" ? body.name : null;
  const email = data.user.email || "";
  const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const isAdmin = Boolean(adminEmail && email.toLowerCase() === adminEmail);

  const user = await prisma.user.upsert({
    where: { id: data.user.id },
    update: {
      email,
      name: name || undefined,
    },
    create: {
      id: data.user.id,
      email,
      name,
    },
  });

  await prisma.$executeRaw`
    UPDATE "User"
    SET "role" = ${isAdmin ? "ADMIN" : "USER"}::"UserRole"
    WHERE "id" = ${data.user.id}
  `;

  const userWithRole = await prisma.user.findUnique({
    where: { id: data.user.id },
  });

  return NextResponse.json({ user: userWithRole || user });
}
