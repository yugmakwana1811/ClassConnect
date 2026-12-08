import "server-only";
import { get } from "@vercel/blob";
import { NextRequest, NextResponse } from "next/server";

export async function storedFileResponse(
  request: NextRequest,
  url: string,
  name: string,
) {
  if (url.startsWith("/"))
    return NextResponse.redirect(new URL(url, request.url));
  if (!process.env.BLOB_READ_WRITE_TOKEN)
    return NextResponse.json(
      { error: "Private storage is not configured" },
      { status: 503 },
    );
  try {
    const blob = await get(url, {
      access: "private",
      token: process.env.BLOB_READ_WRITE_TOKEN,
    });
    if (!blob?.stream)
      return NextResponse.json({ error: "File not found" }, { status: 404 });
    const headers = new Headers();
    blob.headers.forEach((value, key) => headers.set(key, value));
    const contentType = headers.get("content-type");
    if (
      contentType?.toLowerCase().startsWith("text/") &&
      !/charset=/i.test(contentType)
    )
      headers.set("Content-Type", `${contentType}; charset=utf-8`);
    headers.set("Cache-Control", "private, max-age=3600");
    const varyHeaders = new Set(
      (headers.get("Vary") ?? "")
        .split(",")
        .map((value) => value.trim())
        .filter(Boolean),
    );
    varyHeaders.add("Cookie");
    headers.set("Vary", [...varyHeaders].join(", "));
    const etag = headers.get("etag");
    if (etag) {
      headers.set("ETag", etag);
      const ifNoneMatch = request.headers.get("if-none-match");
      if (
        ifNoneMatch &&
        ifNoneMatch.split(",").some((candidate) => {
          const value = candidate.trim();
          return (
            value === "*" ||
            value.replace(/^W\//, "") === etag.replace(/^W\//, "")
          );
        })
      ) {
        return new Response(null, { status: 304, headers });
      }
    }
    headers.set(
      "Content-Disposition",
      `inline; filename="download"; filename*=UTF-8''${encodeURIComponent(name)}`,
    );
    headers.set("X-Content-Type-Options", "nosniff");
    return new Response(blob.stream, { headers });
  } catch (error) {
    console.error(
      "[Class Connect] Private file delivery failed",
      error instanceof Error ? error.message : "Unknown storage error",
    );
    return NextResponse.json(
      { error: "File could not be loaded" },
      { status: 502 },
    );
  }
}
