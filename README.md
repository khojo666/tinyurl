# TinyURL

Turn a long URL into a seven-character short code. The app records each click before redirecting the visitor.

[![Try TinyURL](https://raw.githubusercontent.com/khojo666/khojo666/main/assets/try-tinyurl.svg)](https://tinyurl-tan.vercel.app/)

Paste an HTTP or HTTPS address, select **Shorten**, then **Copy** the result.

**[Test a short link ↗](https://tinyurl-tan.vercel.app/hJisLYb)** — this example redirects back to this repository.

## Run locally

Use Node.js 22 and a separate PostgreSQL database for development. Set `DATABASE_URL` in a local `.env` file.

```sh
npm ci
npx prisma generate
npx prisma migrate deploy
npm run dev
```

Open [localhost:3000](http://localhost:3000). The API allows five new links per IP address in a rolling 60-second window.

## How it works

- [Create a link](app/api/shorten/route.ts) validates the destination, checks the rate limit, and stores a random code in PostgreSQL.
- [Follow a link](app/%5Bslug%5D/route.ts) looks up the code, increments the click count, and redirects. Missing or inactive links return HTTP 404.
