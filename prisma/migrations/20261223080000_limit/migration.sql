CREATE TABLE "ShortenLimit" (
  "key" TEXT PRIMARY KEY,
  "hits" TIMESTAMPTZ(3)[] NOT NULL
);
CREATE INDEX "limit_expiry" ON "ShortenLimit" ((hits[1]));
