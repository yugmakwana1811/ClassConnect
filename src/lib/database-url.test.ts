import { describe, expect, it } from "vitest";
import { withDatabaseTimeouts } from "./database-url";

describe("withDatabaseTimeouts", () => {
  it("adds connection and pool timeouts to a Neon PostgreSQL URL", () => {
    const result = withDatabaseTimeouts(
      "postgresql://user:password@ep-example-pooler.ap-southeast-1.aws.neon.tech/app?sslmode=require",
    );

    expect(result).toBeDefined();
    const url = new URL(result!);
    expect(url.searchParams.get("connect_timeout")).toBe("15");
    expect(url.searchParams.get("pool_timeout")).toBe("15");
    expect(url.searchParams.get("sslmode")).toBe("require");
    expect(url.hostname).toBe("ep-example-pooler.ap-southeast-1.aws.neon.tech");
  });

  it("raises shorter configured timeouts without lowering longer values", () => {
    const result = withDatabaseTimeouts(
      "postgres://user:password@db.example.com/app?connect_timeout=5&pool_timeout=30",
    );
    const url = new URL(result!);

    expect(url.searchParams.get("connect_timeout")).toBe("15");
    expect(url.searchParams.get("pool_timeout")).toBe("30");
  });

  it("preserves unlimited timeouts and unrelated connection parameters", () => {
    const result = withDatabaseTimeouts(
      "postgres://user:password@db.example.com/app?connect_timeout=0&pool_timeout=0&application_name=ClassConnect",
    );
    const url = new URL(result!);

    expect(url.searchParams.get("connect_timeout")).toBe("0");
    expect(url.searchParams.get("pool_timeout")).toBe("0");
    expect(url.searchParams.get("application_name")).toBe("ClassConnect");
  });

  it("leaves missing and invalid input untouched", () => {
    expect(withDatabaseTimeouts(undefined)).toBeUndefined();
    expect(withDatabaseTimeouts("")).toBe("");
    expect(withDatabaseTimeouts("not-a-database-url")).toBe(
      "not-a-database-url",
    );
  });
});
