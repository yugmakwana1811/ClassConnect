"use server";

import bcrypt from "bcryptjs";
import type { User } from "@prisma/client";
import { redirect } from "next/navigation";
import { db, ensureDatabaseConnection } from "@/lib/db";
import { createSession } from "@/lib/auth";
import { loginSchema } from "@/lib/validation";
import {
  assertAuthAllowed,
  authThrottleKey,
  clearAuthFailures,
  recordAuthFailure,
} from "@/lib/auth-throttle";

const DUMMY_PASSWORD_HASH =
  "$2b$12$2gwD2filJ2VA7OTnAXsmYeuBOMe30gvzLn2EKcRFC34OEEzD75EoC";

const DEMO_PASSWORD = "ClassConnect@123";
const DEMO_ACCOUNT_MIGRATIONS = {
  "teacher@classconnect": {
    legacyEmails: ["teacher@classconnect.ai", "teacher@edugrade.ai"],
    role: "TEACHER",
  },
  "student@classconnect": {
    legacyEmails: ["student@classconnect.ai", "student@edugrade.ai"],
    role: "STUDENT",
  },
} as const;

function fail(message: string): never {
  redirect(`/login?error=${encodeURIComponent(message)}`);
}

export async function loginAction(form: FormData) {
  const result = loginSchema.safeParse({
    email: String(form.get("email") ?? ""),
    password: String(form.get("password") ?? ""),
  });

  if (!result.success) {
    fail(result.error.issues[0]?.message ?? "Check your sign-in details.");
  }

  try {
    // Wake and verify a Neon compute before the first auth-table query.
    await ensureDatabaseConnection();

    // Keep all session, rate-limit, and database work in the same guarded
    // block so failures always return a visible message on the login page.
    const throttleKey = await authThrottleKey("login", result.data.email);
    await assertAuthAllowed(throttleKey);

    let user: User | null = await db.user.findUnique({
      where: { email: result.data.email },
    });

    // Migrate only the two published preview accounts, preserving their
    // profile IDs and classroom data from an older deployment.
    const demoAccount =
      DEMO_ACCOUNT_MIGRATIONS[
        result.data.email as keyof typeof DEMO_ACCOUNT_MIGRATIONS
      ];

    if (demoAccount && result.data.password === DEMO_PASSWORD) {
      if (!user) {
        const legacyUsers = await db.user.findMany({
          where: { email: { in: [...demoAccount.legacyEmails] } },
        });

        // Do not guess which account to migrate if multiple old demo records
        // exist; that could attach a different profile to the public demo role.
        if (legacyUsers.length > 1) {
          throw new Error(
            "Multiple legacy demo accounts found. Resolve the duplicate records before signing in.",
          );
        }

        const legacyUser = legacyUsers[0];
        if (legacyUser?.role === demoAccount.role) {
          const passwordHash = await bcrypt.hash(DEMO_PASSWORD, 12);
          user = await db.user.update({
            where: { id: legacyUser.id },
            data: { email: result.data.email, passwordHash },
          });
          await db.session.deleteMany({ where: { userId: user.id } });
        }
      } else if (user.role === demoAccount.role) {
        const hashMatches = await bcrypt.compare(
          DEMO_PASSWORD,
          user.passwordHash,
        );

        if (!hashMatches) {
          const passwordHash = await bcrypt.hash(DEMO_PASSWORD, 12);
          user = await db.user.update({
            where: { id: user.id },
            data: { passwordHash },
          });
          await db.session.deleteMany({ where: { userId: user.id } });
        }
      }
    }

    const passwordMatches = await bcrypt.compare(
      result.data.password,
      user?.passwordHash ?? DUMMY_PASSWORD_HASH,
    );

    if (!user || !passwordMatches) {
      await recordAuthFailure(throttleKey);
      fail("Email or password is incorrect.");
    }

    await clearAuthFailures(throttleKey);
    await createSession(user.id);

    try {
      await db.activityLog.create({
        data: {
          userId: user.id,
          action: "Signed in",
          entityType: "Session",
        },
      });
    } catch (error) {
      // Activity logging must never prevent a valid sign-in.
      console.error(
        "[ClassConnect] Sign-in activity logging failed",
        error instanceof Error ? error.message : "Unknown error",
      );
    }

    redirect(user.role === "TEACHER" ? "/teacher" : "/student");
  } catch (error) {
    // Next.js redirects are control flow, not application failures.
    if (error && typeof error === "object" && "digest" in error) throw error;

    if (
      error instanceof Error &&
      error.message.startsWith("Too many attempts")
    ) {
      fail(error.message);
    }

    console.error(
      "[ClassConnect] Login action failed",
      error instanceof Error ? error.message : "Unknown error",
    );
    fail(
      "Sign-in is temporarily unavailable. Please check your connection and try again.",
    );
  }
}
