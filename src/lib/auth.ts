import "server-only";
import { cookies } from "next/headers";
import { createHmac, randomBytes } from "crypto";
import { db } from "./db";
import type { Role } from "@prisma/client";
import { redirect } from "next/navigation";
import { cache } from "react";

const COOKIE_NAME = "classconnect_session";
// Accept the prior cookie during the transition so active users are not
// unexpectedly signed out. New sessions are always issued with the new name.
const LEGACY_COOKIE_NAME = "edugrade_session";
const SESSION_DAYS = 14;

function sessionSecret() {
  const value = process.env.AUTH_SECRET?.trim();
  if (!value) {
    throw new Error(
      "AUTH_SECRET must be configured in the server environment.",
    );
  }
  if (Buffer.byteLength(value, "utf8") < 32) {
    throw new Error("AUTH_SECRET must contain at least 32 bytes.");
  }
  return value;
}

const hash = (token: string) =>
  createHmac("sha256", sessionSecret()).update(token).digest("hex");

export async function createSession(userId: string) {
  const token = randomBytes(32).toString("base64url");
  const expiresAt = new Date(Date.now() + SESSION_DAYS * 86400000);
  await db.$transaction([
    db.session.deleteMany({ where: { expiresAt: { lt: new Date() } } }),
    db.session.create({
      data: { userId, tokenHash: hash(token), expiresAt },
    }),
  ]);
  const store = await cookies();
  store.set(COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    expires: expiresAt,
  });
  store.delete(LEGACY_COOKIE_NAME);
}

export async function destroySession() {
  const store = await cookies();
  const token =
    store.get(COOKIE_NAME)?.value ??
    store.get(LEGACY_COOKIE_NAME)?.value;
  store.delete(COOKIE_NAME);
  store.delete(LEGACY_COOKIE_NAME);
  if (!token) return;
  try {
    await db.session.deleteMany({ where: { tokenHash: hash(token) } });
  } catch (error) {
    console.error(
      "[Class Connect] Session cleanup failed",
      error instanceof Error ? error.message : "Unknown error",
    );
  }
}

export const getCurrentUser = cache(async function getCurrentUser() {
  const store = await cookies();
  const token =
    store.get(COOKIE_NAME)?.value ??
    store.get(LEGACY_COOKIE_NAME)?.value;
  if (!token) return null;
  const session = await db.session.findUnique({
    where: { tokenHash: hash(token) },
    select: {
      expiresAt: true,
      user: {
        select: {
          id: true,
          email: true,
          name: true,
          role: true,
          avatarUrl: true,
          teacherProfile: { select: { id: true, school: true, subject: true } },
          studentProfile: {
            select: { id: true, school: true, grade: true, rollNumber: true },
          },
        },
      },
    },
  });
  if (!session || session.expiresAt < new Date()) return null;
  return session.user;
});

export const requireUser = cache(async function requireUser(role?: Role) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  if (role && user.role !== role)
    redirect(user.role === "TEACHER" ? "/teacher" : "/student");
  return user;
});
