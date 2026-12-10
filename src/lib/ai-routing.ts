import { isCbseLanguageSubject } from "./education";

export type AIModelConfig = {
  id: string;
  gatewayId: string;
  label: string;
  maxTokens: number;
  reasoning: { max_tokens: number; exclude: boolean } | null;
  temperature: number;
};

export const AI_MODELS = {
  fast: {
    id: "nvidia/nemotron-3.5-lightning:free",
    gatewayId: "gemini-3-flash",
    label: "Fast learning assistant",
    maxTokens: 2_400,
    reasoning: null,
    temperature: 0.25,
  },
  reasoning: {
    id: "nvidia/nemotron-3-ultra-550b-a55b:free",
    gatewayId: "gpt-5-mini",
    label: "Nemotron 3 Ultra",
    maxTokens: 4_200,
    reasoning: { max_tokens: 1_024, exclude: true },
    temperature: 0.25,
  },
  balanced: {
    id: "nvidia/nemotron-3-ultra-550b-a55b:free",
    gatewayId: "gemini-3-flash",
    label: "Nemotron 3 Ultra",
    maxTokens: 4_200,
    reasoning: null,
    temperature: 0.35,
  },
  language: {
    id: "nvidia/nemotron-3-ultra-550b-a55b:free",
    gatewayId: "gemini-3-flash",
    label: "Nemotron 3 Ultra",
    maxTokens: 4_200,
    reasoning: null,
    temperature: 0.4,
  },
  freeRouter: {
    id: "openrouter/free",
    gatewayId: "gemini-3-flash",
    label: "OpenRouter Free Models Router",
    maxTokens: 3_000,
    reasoning: null,
    temperature: 0.35,
  },
} satisfies Record<string, AIModelConfig>;

type RoutingInput = { subject: string; topic: string; type: string };
const stemPattern =
  /\b(math(?:ematic)?s?|algebra|geometry|trigonometry|calculus|statistics|physics|chemistry|biology|biotechnology|science|computer|coding|programming|informatics|data science|artificial intelligence|engineering|electronics?|electrical|automotive|agriculture|horticulture|medical diagnostics|health care|web applications?|geospatial|pharmaceutical)\b/i;
const commercePattern =
  /\b(account(?:ancy|ing)?|book keeping|business|commerce|economics?|entrepreneurship|finance|financial markets?|marketing|salesmanship|retail|banking|insurance|taxation|office procedures|business administration)\b/i;
const languageHumanitiesPattern =
  /\b(language|literature|grammar|writing|history|geography|political|civics|social science|humanities|psychology|sociology|legal studies|fine arts?|painting|music|dance|mass media|library|knowledge tradition|physical education|home science|tourism|photography|design)\b/i;

export function selectAIModel(input: RoutingInput): AIModelConfig {
  const value = input.subject + " " + input.topic;
  if (["DOUBT_HELP", "EXPLANATION", "ANNOUNCEMENT", "FEEDBACK"].includes(input.type)) return AI_MODELS.fast;
  if (isCbseLanguageSubject(input.subject)) return AI_MODELS.fast;
  if (commercePattern.test(value)) return AI_MODELS.balanced;
  if (languageHumanitiesPattern.test(value)) return AI_MODELS.language;
  if (stemPattern.test(value)) return AI_MODELS.reasoning;
  return AI_MODELS.balanced;
}

export function getAIModelCandidates(input: RoutingInput): AIModelConfig[] {
  const primary = selectAIModel(input);
  const secondary =
    primary.id === AI_MODELS.fast.id
      ? AI_MODELS.freeRouter
      : primary.id === AI_MODELS.reasoning.id
      ? AI_MODELS.balanced
      : AI_MODELS.reasoning;
  const all = [primary, secondary, AI_MODELS.freeRouter];
  return all.filter(
    (model, index) =>
      all.findIndex((candidate) => candidate.id === model.id) === index,
  );
}

export function isOfflineAIProvider(provider: string): boolean {
  return (
    provider === "deterministic-fallback" ||
    provider.startsWith("deterministic-fallback:")
  );
}

export function aiProviderFallbackMessage(provider: string): string {
  const reason = provider.split(":")[1] ?? "unknown";
  switch (reason) {
    case "missing-api-key":
      return "Live AI is not configured for this deployment. Add OPENROUTER_API_KEY to the Vercel Production environment and redeploy.";
    case "provider-not-allowed":
      return "OpenRouter blocked the selected model because its serving provider is outside the account's Allowed Providers. To keep Nemotron as the primary model, allow NVIDIA in OpenRouter settings. Class Connect also attempted its configured free-model fallback.";
    case "rate-limited":
      return "OpenRouter's free-tier request limit was reached. The live model may work again when the limit resets.";
    case "invalid-api-key":
      return "OpenRouter rejected the API key. Replace the key in the Vercel Production environment and redeploy.";
    case "account-or-billing-limit":
      return "OpenRouter blocked the request because of an account or billing restriction.";
    case "gateway-unavailable":
      return "Neon AI Gateway is not enabled on the current account plan. Class Connect used its fast editable offline template.";
    case "timeout":
      return "The live model did not finish within the request time limit. Class Connect tried its configured fallback before using this template.";
    case "upstream-unavailable":
      return "OpenRouter's model provider was temporarily unavailable. Class Connect tried its configured free-model fallback.";
    case "empty-response":
      return "The live model returned no usable answer. Class Connect tried its configured free-model fallback.";
    case "network-error":
      return "Class Connect could not reach OpenRouter. Check the deployment's outbound network access and try again.";
    case "request-rejected":
      return "OpenRouter rejected the request. Check the model and provider permissions configured for this account.";
    default:
      return "Live AI could not complete this request. Class Connect used an editable offline template instead.";
  }
}

export function aiProviderLabel(provider: string): string {
  if (isOfflineAIProvider(provider))
    return "Offline template · not a live AI reply";
  if (provider.startsWith("neon:"))
    return "Neon AI Gateway · " + provider.slice("neon:".length);
  const modelId = provider.startsWith("openrouter:")
    ? provider.slice("openrouter:".length)
    : provider;
  const model = Object.values(AI_MODELS).find((item) => item.id === modelId);
  return "OpenRouter · " + (model?.label ?? modelId);
}
