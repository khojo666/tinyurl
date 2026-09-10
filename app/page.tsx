"use client";
import { useState } from "react";

export default function Home() {
  const [url, setUrl] = useState("");
  const [shortUrl, setShortUrl] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setShortUrl("");

    if (!url.trim()) {
      setError("Please enter a URL.");
      return;
    }

    setLoading(true);

    try {
      const res = await fetch("/api/shorten", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ url }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(
          data.error || "Something went wrong. Please try again."
        );
        return;
      }

      setShortUrl(data.shortUrl);
      setUrl("");
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main
      style={{
        maxWidth: 480,
        margin: "80px auto",
        padding: "0 16px",
        fontFamily: "sans-serif",
      }}
    >
      <h1 style={{ fontSize: 48, marginBottom: 34 }}>Tinyurl</h1>

      <form
        onSubmit={handleSubmit}
        style={{ display: "flex", gap: 8 }}
      >
        <input
          type="text"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          placeholder="Paste a long URL"
          style={{
            flex: 1,
            padding: 10,
            fontSize: 16,
            border: "1px solid #ccc",
            borderRadius: 6,
          }}
        />

        <button
          type="submit"
          disabled={loading}
          style={{
            padding: "10px 18px",
            fontSize: 26,
            borderRadius: 10,
            border: "none",
            background: "#111",
            color: "#fff",
            cursor: "pointer",
          }}
        >
          {loading ? "Shortening..." : "Shorten"}
        </button>
      </form>

      {error && (
        <p style={{ color: "crimson", marginTop: 16 }}>
          {error}
        </p>
      )}

      {shortUrl && (
        <div
          style={{
            marginTop: 24,
            padding: 16,
            background: "#111",
            borderRadius: 6,
            color: "#f3f5f1"
          }}
        >
          <a
            href={shortUrl}
            target="_blank"
            rel="noopener noreferrer"
            style={{
              fontSize: 16,
              wordBreak: "break-all",
            }}
          >
            {shortUrl}
          </a>

          <button
            onClick={() => navigator.clipboard.writeText(shortUrl)}
            style={{
              display: "block",
              marginTop: 8,
              padding: "6px 12px",
              cursor: "pointer",
            }}
          >
            Copy
          </button>
        </div>
      )}
    </main>
  );
}