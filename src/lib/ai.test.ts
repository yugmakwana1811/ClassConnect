import { afterEach, describe, expect, it, vi } from "vitest";
import { generateAI } from "./ai";
import { AI_MODELS } from "./ai-routing";

describe("AI service", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
  });

  it("returns a complete offline Government Budget pack when no key is configured", async () => {
    vi.stubEnv("OPENROUTER_API_KEY", "");
    const fetchMock = vi.spyOn(globalThis, "fetch");
    const result = await generateAI({
      type: "REVISION_HELP",
      topic: "Government Budget and Its Components",
      subject: "Economics",
      grade: "12",
      audience: "student",
    });
    expect(result.provider).toBe("deterministic-fallback:missing-api-key");
    expect(result.content).toContain("Three-session revision timetable");
    expect(result.content).toContain("Practice questions");
    expect(result.content).toContain("Complete answer key");
    expect(result.content).toContain("Fiscal Deficit");
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("keeps student doubt support age-appropriate", async () => {
    vi.stubEnv("OPENROUTER_API_KEY", "");
    const result = await generateAI({
      type: "DOUBT_HELP",
      topic: "Sacrificing ratio",
      subject: "Accountancy",
      grade: "12",
      audience: "student",
    });
    expect(result.content).toContain("without giving away assessed work");
    expect(result.content).toContain("Learning safety");
  });

  it("sends a detailed revision prompt to the current commerce model", async () => {
    vi.stubEnv("OPENROUTER_API_KEY", "test-key-not-a-real-secret");
    const fetchMock = vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response(
        JSON.stringify({ choices: [{ message: { content: "Complete revision guide" } }] }),
        { status: 200 },
      ),
    );
    const result = await generateAI({
      type: "REVISION_HELP",
      topic: "Government Budget and Its Components",
      subject: "Economics",
      grade: "12",
    });
    const body = JSON.parse(String(fetchMock.mock.calls[0]?.[1]?.body));
    expect(body.model).toBe(AI_MODELS.reasoning.id);
    expect(body.max_tokens).toBeGreaterThanOrEqual(4_000);
    expect(body.provider).toEqual({ allow_fallbacks: true });
    expect(fetchMock.mock.calls[0]?.[1]?.signal).toBeDefined();
    expect(body.messages[1].content).toContain("exactly 10 exam-style questions");
    expect(body.messages[1].content).toContain("complete answer key");
    expect(body.messages[1].content).toContain("Revenue Deficit");
    expect(result.content).toBe("Complete revision guide");
  });

  it("fails over after an upstream provider error", async () => {
    vi.stubEnv("OPENROUTER_API_KEY", "test-key-not-a-real-secret");
    vi.spyOn(console, "warn").mockImplementation(() => undefined);
    const fetchMock = vi.spyOn(globalThis, "fetch")
      .mockResolvedValueOnce(new Response(null, { status: 503 }))
      .mockResolvedValueOnce(new Response(
        JSON.stringify({ choices: [{ message: { content: "Failover answer" } }] }),
        { status: 200 },
      ));
    const result = await generateAI({
      type: "EXPLANATION",
      topic: "The French Revolution",
      subject: "History",
      grade: "9",
    });
    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(result.content).toBe("Failover answer");
  });

  it("stops on an account-wide free-tier rate limit instead of wasting more requests", async () => {
    vi.stubEnv("OPENROUTER_API_KEY", "test-key-not-a-real-secret");
    vi.spyOn(console, "warn").mockImplementation(() => undefined);
    const fetchMock = vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response(JSON.stringify({
        error: {
          code: 429,
          message: "Daily limit reached",
          metadata: { limit_source: "openrouter_free_tier_daily" },
        },
      }), { status: 429 }),
    );
    const result = await generateAI({
      type: "REVISION_HELP",
      topic: "Government Budget",
      subject: "Economics",
      grade: "12",
    });
    expect(fetchMock).toHaveBeenCalledOnce();
    expect(result.provider).toBe("deterministic-fallback:rate-limited");
  });

  it("falls through when Nemotron is blocked by the OpenRouter provider allowlist", async () => {
    vi.stubEnv("OPENROUTER_API_KEY", "test-key-not-a-real-secret");
    vi.spyOn(console, "error").mockImplementation(() => undefined);
    const fetchMock = vi.spyOn(globalThis, "fetch")
      .mockResolvedValueOnce(new Response(JSON.stringify({
        error: {
          code: 404,
          message: "No allowed providers are available for the selected model.",
          metadata: {
            available_providers: ["nvidia"],
            failed_routing_step: "Filter by Allowed Providers",
          },
        },
      }), { status: 404 }))
      .mockResolvedValueOnce(new Response(
        JSON.stringify({ choices: [{ message: { content: "Fallback model answer" } }] }),
        { status: 200 },
      ));
    const result = await generateAI({
      type: "EXPLANATION",
      topic: "Government Budget",
      subject: "Economics",
      grade: "12",
    });
    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(JSON.parse(String(fetchMock.mock.calls[1]?.[1]?.body)).model).toBe("openrouter/free");
    expect(result.content).toBe("Fallback model answer");
    expect(result.provider).toBe("openrouter:openrouter/free");
  });

  it("tries OpenRouter's dynamic free router after fixed models fail", async () => {
    vi.stubEnv("OPENROUTER_API_KEY", "test-key-not-a-real-secret");
    vi.spyOn(console, "warn").mockImplementation(() => undefined);
    const fetchMock = vi.spyOn(globalThis, "fetch")
      .mockResolvedValueOnce(new Response(null, { status: 503 }))
      .mockResolvedValueOnce(new Response(
        JSON.stringify({ choices: [{ message: { content: "Dynamic route answer" } }] }),
        { status: 200 },
      ));
    const result = await generateAI({
      type: "EXPLANATION",
      topic: "Electricity",
      subject: "Physics",
      grade: "10",
    });
    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(JSON.parse(String(fetchMock.mock.calls[1]?.[1]?.body)).model).toBe("openrouter/free");
    expect(result.content).toBe("Dynamic route answer");
  });

  it("uses the configured Neon AI Gateway when OpenRouter is unavailable", async () => {
    vi.stubEnv("OPENROUTER_API_KEY", "");
    vi.stubEnv("NEON_AI_GATEWAY_BASE_URL", "https://gateway.example.test");
    vi.stubEnv("NEON_AI_GATEWAY_TOKEN", "gateway-test-token");
    const fetchMock = vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response(
        JSON.stringify({ choices: [{ message: { content: "Fast gateway answer" } }] }),
        { status: 200 },
      ),
    );
    const result = await generateAI({
      type: "DOUBT_HELP",
      topic: "Why does a quadratic equation have two roots?",
      subject: "Mathematics",
      grade: "10",
      audience: "student",
    });
    const [url, init] = fetchMock.mock.calls[0] ?? [];
    const body = JSON.parse(String(init?.body));
    expect(url).toBe("https://gateway.example.test/v1/chat/completions");
    expect(init?.headers).toMatchObject({ Authorization: "Bearer gateway-test-token" });
    expect(body.model).toBe(AI_MODELS.fast.gatewayId);
    expect(body.provider).toBeUndefined();
    expect(result.provider).toBe(`neon:${AI_MODELS.fast.gatewayId}`);
    expect(result.content).toBe("Fast gateway answer");
  });

  it("stops immediately when Neon AI Gateway is disabled for the plan", async () => {
    vi.stubEnv("OPENROUTER_API_KEY", "");
    vi.stubEnv("NEON_AI_GATEWAY_BASE_URL", "https://gateway.example.test");
    vi.stubEnv("NEON_AI_GATEWAY_TOKEN", "gateway-test-token");
    const fetchMock = vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response(
        JSON.stringify({
          error: { message: "AI Gateway is not enabled on this account's current plan." },
        }),
        { status: 403 },
      ),
    );
    const result = await generateAI({
      type: "DOUBT_HELP",
      topic: "Quadratic equations",
      subject: "Mathematics",
      grade: "10",
    });
    expect(fetchMock).toHaveBeenCalledOnce();
    expect(result.provider).toBe("deterministic-fallback:gateway-unavailable");
  });
});
