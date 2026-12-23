import { createHash } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { customAlphabet } from "nanoid";

const nanoid = customAlphabet(
  "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789",
  7
);

async function allowRequest(ip: string) {
  const key = createHash("sha256").update(ip).digest("hex");
  // The row lock on conflict serializes concurrent requests for this IP.
  // Keep only the five newest successful reservations, newest first.
  const rows = await prisma.$queryRaw<{ allowed: number }[]>`
    WITH expired AS (
      DELETE FROM "ShortenLimit"
      WHERE hits[1] < now() - interval '1 hour' AND "key" <> ${key}
    )
    INSERT INTO "ShortenLimit" ("key", hits) VALUES (${key}, ARRAY[now()])
    ON CONFLICT ("key") DO UPDATE SET hits =
      ARRAY[now()] || "ShortenLimit".hits[1:4]
    WHERE "ShortenLimit".hits[5] IS NULL
       OR "ShortenLimit".hits[5] <= now() - interval '60 seconds'
    RETURNING 1 AS allowed
  `;
  return rows.length > 0;
}

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null);
  const input = typeof body?.url === "string" ? body.url.trim() : "";
  const url = input.length <= 4096 ? URL.parse(input) : null;
  if (!url || !["http:", "https:"].includes(url.protocol) || url.username || url.password) {
    return NextResponse.json({ error: "Enter a valid HTTP or HTTPS URL." }, { status: 400 });
  }

  try {
    const ip = req.headers.get("x-forwarded-for")?.split(",")[0].trim() || "anonymous";
    if (!(await allowRequest(ip))) {
      return NextResponse.json({ error: "Five links per minute. Try again shortly." }, { status: 429 });
    }
    const link = await prisma.link.create({
      data: { originalUrl: url.href, shortSlug: nanoid() },
    });
    return NextResponse.json({ shortUrl: new URL("/" + link.shortSlug, req.url).href });
  } catch (error) {
    console.error("Link creation failed", error instanceof Error ? error.name : "Unknown");
    return NextResponse.json({ error: "Link storage is unavailable. Please retry." }, { status: 503 });
  }
}
