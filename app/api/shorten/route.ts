import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { ratelimit } from "@/lib/redis";
import { customAlphabet } from "nanoid";

const nanoid = customAlphabet(
  "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789",
  7
);

export async function POST(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for") ?? "anonymous";

  const { success } = await ratelimit.limit(ip);

  if (!success) {
    return NextResponse.json(
      { error: "Rate limit exceeded. Try again later." },
      { status: 429 }
    );
  }

  const { url } = await req.json();

  if (!url || typeof url !== "string") {
    return NextResponse.json(
      { error: "URL is required." },
      { status: 400 }
    );
  }

  let slug = nanoid();

  const existing = await prisma.link.findUnique({
    where: { shortSlug: slug },
  });

  if (existing) slug = nanoid();

  const link = await prisma.link.create({
    data: {
      originalUrl: url,
      shortSlug: slug,
    },
  });

  return NextResponse.json({
    shortUrl: `${req.nextUrl.origin}/${link.shortSlug}`,
  });
}