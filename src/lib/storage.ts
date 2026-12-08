import "server-only";
import { del, head, put } from "@vercel/blob";
import { mkdir, writeFile } from "fs/promises";
import path from "path";
import { randomUUID } from "crypto";

export const MAX_ANSWER_PAGE_SIZE = 10 * 1024 * 1024;
const MAX_SERVER_UPLOAD_SIZE = 3 * 1024 * 1024;
const ALLOWED = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "application/pdf",
  "text/plain",
]);

function hasBlobCredentials() {
  // Vercel injects BLOB_STORE_ID for connected stores and supplies a
  // short-lived OIDC token in the function request context. A static token
  // remains supported for local development and non-Vercel deployments.
  return Boolean(
    process.env.BLOB_STORE_ID || process.env.BLOB_READ_WRITE_TOKEN,
  );
}

export function validateFile(file: File, imageOnly = false) {
  if (!file.size) throw new Error("The selected file is empty.");
  if (file.size > MAX_SERVER_UPLOAD_SIZE)
    throw new Error("Files must be 3 MB or smaller.");
  if (!ALLOWED.has(file.type) || (imageOnly && !file.type.startsWith("image/")))
    throw new Error(
      imageOnly
        ? "Upload a JPG, PNG, or WebP image."
        : "Upload a JPG, PNG, WebP, PDF, or text file.",
    );
}

export async function verifyPrivateUpload(
  url: string,
  expectedPrefix: string,
  imageOnly = false,
) {
  if (!hasBlobCredentials())
    throw new Error(
      "Private file storage is not connected. Connect a Vercel Blob store or configure BLOB_READ_WRITE_TOKEN.",
    );

  // Do not pass a static token explicitly: @vercel/blob will use the
  // request-scoped Vercel OIDC token when a connected store is configured.
  const metadata = await head(url);
  if (!metadata.pathname.startsWith(expectedPrefix))
    throw new Error("The uploaded file does not belong to this assignment.");
  if (
    !ALLOWED.has(metadata.contentType) ||
    (imageOnly && !metadata.contentType.startsWith("image/"))
  )
    throw new Error("The uploaded file type is not supported.");
  if (
    !metadata.size ||
    metadata.size > (imageOnly ? MAX_ANSWER_PAGE_SIZE : MAX_SERVER_UPLOAD_SIZE)
  )
    throw new Error("The uploaded file exceeds the allowed size.");
  return metadata;
}

export async function storeFile(file: File, folder: string) {
  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "-");
  const filename = `${folder}/${randomUUID()}-${safeName}`;

  if (hasBlobCredentials()) {
    // The SDK selects Vercel OIDC for connected stores and falls back to
    // BLOB_READ_WRITE_TOKEN when using a static-token deployment.
    const blob = await put(filename, file, {
      access: "private",
      addRandomSuffix: false,
    });
    return blob.url;
  }

  if (process.env.NODE_ENV === "production") {
    throw new Error(
      "File storage is not configured. Connect a private Vercel Blob store or set BLOB_READ_WRITE_TOKEN.",
    );
  }

  const dir = path.join(process.cwd(), "public", "uploads", folder);
  await mkdir(dir, { recursive: true });
  await writeFile(
    path.join(dir, path.basename(filename)),
    Buffer.from(await file.arrayBuffer()),
  );
  return `/uploads/${folder}/${path.basename(filename)}`;
}

export async function deleteStoredFile(url: string) {
  if (!url.startsWith("https://")) return;
  if (!hasBlobCredentials())
    throw new Error(
      "Private file storage is not connected. Connect a Vercel Blob store or configure BLOB_READ_WRITE_TOKEN.",
    );
  // Use request-scoped OIDC where available; the SDK falls back to the
  // configured static token for legacy or non-Vercel environments.
  await del(url);
}
