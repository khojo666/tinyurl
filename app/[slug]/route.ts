import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params;

  const link = await prisma.link.findUnique({
    where: { shortSlug: slug },
  });

  if (!link || !link.isActive) {
    return NextResponse.json(
      { error: "This link doesn't exist." },
      { status: 404 }
    );
  }

  await prisma.link.update({
    where: { shortSlug: slug },
    data: {
      clickCount: {
        increment: 1,
      },
    },
  });

  return NextResponse.redirect(link.originalUrl);
}