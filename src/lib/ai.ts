import "server-only";
import type { AIContentType } from "@prisma/client";
import { getAIModelCandidates, type AIModelConfig } from "@/lib/ai-routing";

export type GenerateInput = {
  type: AIContentType;
  topic: string;
  subject: string;
  grade: string;
  details?: string;
  context?: string;
  audience?: "teacher" | "student";
};
export type GenerateResult = { content: string; provider: string };

const OPENROUTER_ENDPOINT =
  "https://openrouter.ai/api/v1/chat/completions" as const;

const label: Record<AIContentType, string> = {
  LESSON_PLAN: "Lesson plan",
  EXPLANATION: "Topic explanation",
  NOTES: "Study notes",
  QUESTIONS: "Question set",
  QUIZ: "Quiz",
  FEEDBACK: "Feedback suggestion",
  REVISION_SHEET: "Revision sheet",
  ANNOUNCEMENT: "Announcement",
  DOUBT_HELP: "Doubt support",
  REVISION_HELP: "Revision plan",
};

function governmentBudgetOfflinePack(i: GenerateInput): string | null {
  if (
    !/government budget|budget and its components/i.test(i.topic) ||
    !/economics/i.test(i.subject)
  ) return null;
  return [
    "Complete Revision Pack: Government Budget and Its Components · Economics · Class " + i.grade,
    "",
    "1. Meaning",
    "A government budget is an annual statement of the estimated receipts and expenditure of the government for a financial year. It shows how the government plans to raise resources and use them for public services and economic objectives.",
    "",
    "2. Objectives",
    "• Reallocation of resources: direct resources towards socially useful activities and public goods.",
    "• Redistribution of income: progressive taxes, subsidies and welfare expenditure can reduce inequalities.",
    "• Economic stability: influence aggregate demand to manage inflation, recession and fluctuations.",
    "• Economic growth: support infrastructure, education, health and productive capacity.",
    "• Management of public enterprises: provide essential services where public provision is needed.",
    "",
    "3. Budget receipts",
    "Revenue receipts neither create a liability nor reduce government assets. They include tax revenue (income tax, GST) and non-tax revenue (fees, fines, dividends and interest receipts).",
    "Capital receipts either create a liability or reduce government assets. Borrowings create a liability; recovery of loans and disinvestment reduce assets. Borrowings are not non-debt capital receipts.",
    "",
    "4. Budget expenditure",
    "Revenue expenditure is generally incurred for normal government functioning and does not directly create assets or reduce liabilities. Examples: salaries, pensions, subsidies and interest payments.",
    "Capital expenditure creates assets or reduces liabilities. Examples: building roads, schools and hospitals, buying equipment and repaying loan principal.",
    "",
    "5. Deficit measures",
    "Revenue Deficit = Revenue Expenditure − Revenue Receipts. It shows the excess of revenue expenditure over revenue receipts.",
    "Fiscal Deficit = Total Expenditure − (Revenue Receipts + Non-debt Capital Receipts). It measures the government's total borrowing requirement.",
    "Primary Deficit = Fiscal Deficit − Interest Payments. It shows the fiscal deficit excluding interest payments on past borrowings.",
    "",
    "6. Three-session revision timetable (60 minutes each)",
    "Session 1: 10 min meaning/objectives; 20 min revenue and capital receipts; 20 min classify examples; 10 min closed-book recall. Output: definition sheet and receipt comparison chart.",
    "Session 2: 15 min revenue/capital expenditure; 20 min all three deficit formulas; 15 min numerical illustrations; 10 min correct mistakes. Output: formula sheet and worked examples.",
    "Session 3: 30 min attempt questions; 20 min check the answer key; 10 min revise weak areas. Output: corrected practice paper.",
    "",
    "7. Practice questions",
    "MCQ 1. Which receipt creates a liability? (A) GST (B) Fees (C) Borrowings (D) Fines",
    "MCQ 2. Which is a revenue receipt? (A) Loan recovery (B) Income tax (C) Borrowings (D) Disinvestment",
    "MCQ 3. Construction of a bridge is: (A) Revenue expenditure (B) Capital expenditure (C) Revenue receipt (D) Capital receipt",
    "MCQ 4. Primary deficit is fiscal deficit less: (A) Tax revenue (B) Interest payments (C) Revenue expenditure (D) Non-debt capital receipts",
    "Q5 (2 marks). State any two objectives of a government budget.",
    "Q6 (3 marks). Distinguish between revenue and capital receipts with examples.",
    "Q7 (3 marks). Distinguish between revenue and capital expenditure with examples.",
    "Q8 (4 marks). Explain how a government budget can reduce income inequality and promote economic stability.",
    "Q9 (4 marks). Revenue expenditure is ₹8,00,000 crore and revenue receipts are ₹6,50,000 crore. Calculate revenue deficit and interpret it.",
    "Q10 (6 marks). Explain revenue deficit, fiscal deficit and primary deficit with their formulas.",
    "",
    "8. Complete answer key",
    "1. C — borrowings create a repayment liability.",
    "2. B — income tax is a tax revenue receipt.",
    "3. B — a bridge is a physical asset.",
    "4. B — Primary Deficit = Fiscal Deficit − Interest Payments.",
    "5. Any two: reallocation of resources, redistribution of income, economic stability, economic growth or management of public enterprises. Explain each.",
    "6. Revenue receipts do not create liabilities or reduce assets, e.g. GST or fees. Capital receipts create liabilities or reduce assets, e.g. borrowings, loan recovery or disinvestment.",
    "7. Revenue expenditure is regular expenditure that generally does not create assets, e.g. salaries. Capital expenditure creates assets or reduces liabilities, e.g. building a road or repaying loan principal.",
    "8. Progressive taxes and welfare expenditure reduce inequality. Changes in taxes and expenditure influence aggregate demand and can help manage inflation or recession.",
    "9. Revenue Deficit = ₹8,00,000 crore − ₹6,50,000 crore = ₹1,50,000 crore. Revenue expenditure exceeds revenue receipts by ₹1,50,000 crore.",
    "10. Revenue Deficit = Revenue Expenditure − Revenue Receipts. Fiscal Deficit = Total Expenditure − (Revenue Receipts + Non-debt Capital Receipts). Primary Deficit = Fiscal Deficit − Interest Payments.",
    "",
    "9. Common mistakes and self-check",
    "• Borrowings are capital receipts but are not non-debt capital receipts.",
    "• Loan recovery reduces assets; borrowing creates a liability.",
    "• Subtract interest payments from fiscal deficit to calculate primary deficit.",
    "□ I can explain budget objectives. □ I can classify receipts and expenditure. □ I can write all three deficit formulas. □ I can calculate a deficit. □ I can solve a case-based question.",
  ].join("\n") +
    (i.details?.trim() ? "\n\nExtra focus requested:\n" + i.details.trim() : "") +
    (i.audience === "student"
      ? "\n\nLearning note: This is an offline study template, not a live AI reply. Verify it against your current NCERT/class notes."
      : "\n\nTeacher review: This is an offline template, not a live AI reply. Verify it against the prescribed syllabus.");
}

function fallback(i: GenerateInput): string {
  const head = `${label[i.type]}: ${i.topic} · ${i.subject} · Class ${i.grade}`;
  const studentFacing = i.audience === "student";
  const safety = studentFacing
    ? "\n\nLearning safety: This is AI-assisted guidance and may contain errors. Check it against your class materials, show your own working, and ask your teacher when unsure."
    : "\n\nTeacher review: This is an AI-assisted suggestion. Verify accuracy, adapt it to learner needs, and approve it before classroom or evaluation use.";
  if (i.type === "REVISION_HELP") {
    const budgetPack = governmentBudgetOfflinePack(i);
    if (budgetPack) return budgetPack;
    return [
      head,
      "",
      "Topic notes: Define the key terms, explain the main concepts and classifications, and include the formulas or formats that belong to this topic. Use relevant examples.",
      "",
      "Three-session revision timetable",
      "Session 1 (60 min): definitions (15 min), core concepts (25 min), examples (10 min), closed-book recall (10 min).",
      "Session 2 (60 min): classifications or methods (15 min), worked examples (25 min), common errors (10 min), corrections (10 min).",
      "Session 3 (60 min): mixed practice (30 min), self-marking (20 min), weak areas (10 min).",
      "",
      "Practice questions",
      "1. Define " + i.topic + " and explain its purpose. (2 marks)",
      "2. Explain two important features. (3 marks)",
      "3. Differentiate between two key concepts. (3 marks)",
      "4. Give a relevant example and explain it. (3 marks)",
      "5. Explain the major components or stages. (4 marks)",
      "6. Apply the topic to a short situation. (4 marks)",
      "7. Identify and correct a common misconception. (3 marks)",
      "8. Write a structured answer on the importance of this topic. (5 marks)",
      "",
      "Answer guide: Q1 definition and purpose; Q2 two explained features; Q3 comparison of meanings and effects; Q4 example linked to the concept; Q5 components in order; Q6 apply the correct rule; Q7 explain and correct the misconception; Q8 introduction, four relevant points and conclusion.",
      "",
      "Common mistakes: memorising without understanding, skipping working, using unrelated examples and ignoring the question's command word.",
      "□ I can define the topic. □ I can explain key concepts. □ I can give examples. □ I can apply the method. □ I can check my answers.",
      i.audience === "student"
        ? "Learning note: This is an offline study template, not a live AI reply. Check it against your class materials."
        : "Teacher review: This is an offline template, not a live AI reply. Verify it before classroom use.",
    ].join("\n");
  }

  const templates: Partial<Record<AIContentType, string>> = {
    LESSON_PLAN: `${head}\n\nLearning outcomes\n• Explain the core concept using precise subject vocabulary.\n• Apply the concept to one CBSE-style problem.\n• Identify and correct a common misconception.\n\n45-minute flow\n1. Connect (5 min): Use a familiar real-life scenario and a diagnostic question.\n2. Model (10 min): Teacher think-aloud with one worked example.\n3. Guided practice (12 min): Pairs solve a scaffolded question; pause for a hinge check.\n4. Independent practice (12 min): Students attempt one board-style question.\n5. Exit ticket (6 min): One concept question and one application question.\n\nDifferentiation\n• Support: vocabulary bank and partially completed working.\n• Stretch: justify an alternative method and compare outcomes.\n\nEvidence of learning\nCollect the exit ticket and group students for the next revision cycle.`,
    NOTES: `${head}\n\nCore idea\n${i.topic} should be understood as a connected process, not a formula to memorise.\n\nKey points\n• Define each term before applying it.\n• Show the full method and working.\n• Link every entry or step to its effect.\n• Check units, signs, ratios, and final presentation.\n\nCommon mistake\nStudents often jump to the final step without establishing the governing rule. Write the rule first, then substitute values.\n\nQuick recall\nExplain the concept in 30 words, solve one example, and name one error to avoid.`,
    QUESTIONS: `${head}\n\n1. Recall (2 marks): Define ${i.topic} and state one key feature.\n2. Explain (3 marks): Distinguish the concept from a closely related idea.\n3. Apply (5 marks): Solve a structured CBSE-style scenario, showing complete working.\n4. Analyse (5 marks): Identify two errors in a worked response and correct them.\n5. Reflect (2 marks): Write one check you would perform before finalising your answer.\n\nSuggested marking approach\nAward method marks separately from the final answer; accept valid alternative working.`,
    EXPLANATION: `${head}\n\nThink of ${i.topic} as a sequence of decisions: identify the rule, collect the relevant facts, apply the method, and check what the result means. Start with a simple example, then vary one condition at a time.\n\nWhy it matters\nIt connects classroom procedure to the reasoning examiners expect to see.\n\nCheck your understanding\nCan you explain why each step is needed, not only reproduce it?`,
    QUIZ: `${head}\n\n1. Which statement best describes ${i.topic}?\nA. A distractor based on a common error\nB. The precise concept definition ✓\nC. An unrelated rule\nD. A partly true but incomplete statement\n\n2. In a new scenario, what should be established first?\nA. The governing rule ✓\nB. The final answer\nC. The presentation format\nD. An assumption\n\n3. Short response: Apply the concept and justify one step.`,
    REVISION_SHEET: `${head}\n\nMust know\n• Definition and purpose\n• Standard method or format\n• Two common adjustments\n• One frequent exam error\n\n20-minute revision loop\n5 min recall without notes → 8 min worked question → 4 min error check → 3 min teach-back.\n\nSelf-check\n□ I can define it. □ I can apply it. □ I can explain my working. □ I can spot a mistake.`,
    ANNOUNCEMENT: `${head}\n\nHello everyone,\nWe will focus on ${i.topic} in our next learning cycle. Please review the shared notes and bring one question or example you found challenging. Complete the short preparation task before class so we can spend more time on guided practice.`,
    FEEDBACK: `${head}\n\nWhat is working\nThe response shows a sound start and relevant method.\n\nNext improvement\nMake each reasoning step visible, check the governing rule, and label the final answer clearly.\n\nAction for the learner\nCorrect one similar question using a different colour, then explain the corrected step in one sentence.`,
    DOUBT_HELP: `${head}\n\nLet’s unpack this without giving away assessed work. First, write what you already know and identify the exact step where the reasoning becomes unclear. Use this hint: connect the question facts to the governing rule before choosing a formula or entry.\n\nTry it\nExplain your next step in one sentence. If it still feels uncertain, ask your teacher with the working you have attempted.`,
    REVISION_HELP: `${head}\n\nToday: 10-minute recall, one guided example, one independent question.\nTomorrow: correct errors and retry without notes.\nAfter 3 days: mixed practice with a related topic.\nAfter 7 days: timed retrieval check.\n\nFocus signal\nPrioritise errors in method before speed or presentation.`,
  };
  return (
    (templates[i.type] ??
      `${head}\n\nCreate a clear, age-appropriate learning resource with worked examples and checks for understanding.`) +
    (i.details
      ? `\n\n${studentFacing ? "Learner context" : "Teacher context"}\n${i.details}`
      : "") +
    safety
  );
}

export async function generateAI(
  input: GenerateInput,
): Promise<GenerateResult> {
  const apiKey = process.env.OPENROUTER_API_KEY?.trim();
  if (!apiKey) {
    console.error(
      "[Class Connect AI] OPENROUTER_API_KEY is missing or empty in this deployment.",
    );
    return {
      content: fallback(input),
      provider: "deterministic-fallback:missing-api-key",
    };
  }

  const systemPrompt =
    input.audience === "student"
      ? "You are an expert, supportive CBSE learning assistant for a school student in India. Use clear language at the student's class level. Normal revision requests should include complete explanations, examples, practice questions and answers."
      : "You are an expert CBSE teaching assistant in India. Produce accurate, complete and editable classroom resources.";
  const taskBrief =
    input.type === "REVISION_HELP"
      ? [
          "Create a complete revision pack, not merely a timetable or to-do list.",
          "Include a chapter overview; detailed topic notes with definitions, key concepts, classifications and formulas; at least two worked examples; a three-session 60-minute revision timetable with exact time allocations and outputs; exactly 10 exam-style questions (4 MCQs, 3 short-answer, 2 application/case-based and 1 long-answer); a complete answer key with explanations, working and marking points; common mistakes; and a final self-check.",
          /government budget|budget and its components/i.test(input.topic) && /economics/i.test(input.subject)
            ? "For Class XII Economics Government Budget, cover meaning and objectives; revenue receipts (tax and non-tax) and capital receipts; revenue and capital expenditure; Revenue Deficit, Fiscal Deficit and Primary Deficit with correct formulas, meanings and examples. Clearly distinguish borrowings from non-debt capital receipts."
            : "Only include concepts and formulas genuinely relevant to the requested subject and class. Do not invent syllabus content."
        ].join("\n")
      : input.type === "DOUBT_HELP"
        ? "Answer the actual doubt step by step. Explain the concept, use a worked example where useful, identify a common mistake and finish with one practice question and answer. For active graded work, teach with a similar example."
        : input.type === "EXPLANATION"
          ? "Give a complete explanation with definition, purpose, key parts, step-by-step reasoning, a worked example, common misconceptions and three understanding-check questions with answers."
          : input.type === "QUESTIONS" || input.type === "QUIZ"
            ? "Create at least 10 topic-specific questions and a separate complete answer key. Include recall, understanding and application, with calculations and marking points where relevant."
            : input.type === "NOTES" || input.type === "REVISION_SHEET"
              ? "Create detailed study notes, not just a timetable. Include definitions, key ideas, classifications, formulas or formats, examples, common errors and five active-recall questions with answers."
              : input.type === "LESSON_PLAN"
                ? "Create a classroom-ready plan with measurable outcomes, timed teaching activities, teacher prompts, actual example questions and expected answers, checks for understanding and differentiation."
                : "Create the complete requested resource itself, ready to use or edit.";
  const userPrompt = [
    "Resource: " + label[input.type],
    "Subject: " + input.subject,
    "Class/grade: " + input.grade,
    "Topic/question: " + input.topic,
    "Required output:\n" + taskBrief,
    input.details?.trim() ? "Additional instructions:\n" + input.details.trim() : "",
    input.context?.trim() ? "Relevant context:\n" + input.context.trim() : "",
    "Prioritise accuracy and completeness over brevity. Do not merely list tasks the user should do; produce the actual requested material."
  ].filter(Boolean).join("\n\n");

  const models = getAIModelCandidates(input);
  const isQuickAnswer =
    input.type === "DOUBT_HELP" ||
    input.type === "EXPLANATION" ||
    input.type === "ANNOUNCEMENT";
  const totalBudgetMs = input.type === "REVISION_HELP" ? 150_000 : 75_000;
  const deadline = Date.now() + totalBudgetMs;
  let failureCode = "unknown";

  for (let index = 0; index < models.length; index += 1) {
    const model = models[index]!;
    const remainingMs = deadline - Date.now();
    if (remainingMs <= 2_000) {
      failureCode = "timeout";
      break;
    }

    // Bound each provider attempt so one slow free endpoint cannot hold the
    // form submission for minutes. Keep a short reserve for model failover.
    const reserveForFallbackMs = index < models.length - 1 ? 8_000 : 0;
    const perAttemptLimitMs = isQuickAnswer
      ? 35_000
      : input.type === "REVISION_HELP"
        ? 120_000
        : 65_000;
    const timeoutMs = Math.max(
      2_000,
      Math.min(perAttemptLimitMs, remainingMs - reserveForFallbackMs),
    );
    const startedAt = Date.now();

    try {
      const content = await requestOpenRouter(
        apiKey,
        { ...model, maxTokens: maxTokensForType(input.type) },
        systemPrompt,
        userPrompt,
        timeoutMs,
      );
      console.info("[Class Connect AI] Generation completed.", {
        modelId: model.id,
        type: input.type,
        durationMs: Date.now() - startedAt,
        outputCharacters: content.length,
      });
      return {
        content,
        provider: `openrouter:${model.id}`,
      };
    } catch (error) {
      failureCode = failureCodeFor(error);
      console.error("[Class Connect AI] OpenRouter model request failed.", {
        modelId: model.id,
        type: input.type,
        durationMs: Date.now() - startedAt,
        failureCode,
        error: error instanceof Error ? error.message : "Unknown provider error",
      });
      if (error instanceof OpenRouterError && error.stopFailover) break;
    }
  }

  console.error(
    "[Class Connect AI] Live generation failed; returning the editable offline fallback.",
    { failureCode },
  );
  return {
    content: fallback(input),
    provider: `deterministic-fallback:${failureCode}`,
  };
}

function maxTokensForType(type: AIContentType): number {
  switch (type) {
    case "DOUBT_HELP":
      return 1_800;
    case "EXPLANATION":
      return 2_600;
    case "ANNOUNCEMENT":
      return 900;
    case "NOTES":
    case "REVISION_SHEET":
    case "LESSON_PLAN":
      return 3_600;
    case "QUESTIONS":
    case "QUIZ":
      return 4_500;
    case "REVISION_HELP":
      return 6_000;
    case "FEEDBACK":
      return 1_800;
    default:
      return 3_000;
  }
}

function failureCodeFor(error: unknown): string {
  if (error instanceof OpenRouterError) return error.failureCode;
  if (
    error instanceof Error &&
    (error.name === "TimeoutError" ||
      error.name === "AbortError" ||
      /timed? ?out|timeout|aborted/i.test(error.message))
  ) {
    return "timeout";
  }
  return "network-error";
}

class OpenRouterError extends Error {
  constructor(
    message: string,
    readonly failureCode = "unknown",
    readonly stopFailover = false,
  ) {
    super(message);
    this.name = "OpenRouterError";
  }
}

async function requestOpenRouter(
  apiKey: string,
  model: AIModelConfig,
  systemPrompt: string,
  userPrompt: string,
  timeoutMs: number,
): Promise<string> {
  const response = await fetch(OPENROUTER_ENDPOINT, {
    method: "POST",
    headers: {
      Authorization: "Bearer " + apiKey,
      "Content-Type": "application/json",
      "X-Title": "Class Connect AI",
    },
    body: JSON.stringify({
      model: model.id,
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt },
      ],
      max_tokens: model.maxTokens,
      ...(model.reasoning ? { reasoning: model.reasoning } : {}),
      provider: { allow_fallbacks: true },
      temperature: model.temperature,
    }),
    signal: AbortSignal.timeout(timeoutMs),
  });

  const data: unknown = await response.json().catch(() => null);
  if (!response.ok) {
    const errorObject =
      data && typeof data === "object"
        ? (data as { error?: unknown }).error
        : null;
    const info =
      errorObject && typeof errorObject === "object"
        ? (errorObject as {
            message?: unknown;
            metadata?: Record<string, unknown>;
          })
        : null;
    const rawMessage =
      typeof info?.message === "string"
        ? info.message
        : "No provider details returned";
    const message = rawMessage.slice(0, 180);
    const metadata = info?.metadata ?? {};
    const limitSource =
      typeof metadata.limit_source === "string" ? metadata.limit_source : "";
    const accountWideLimit =
      limitSource.startsWith("openrouter_free_tier_per_minute") ||
      limitSource.startsWith("openrouter_free_tier_daily");
    const noAllowedProviders =
      /no allowed providers/i.test(rawMessage) ||
      metadata.failed_routing_step === "Filter by Allowed Providers";
    const failureCode = noAllowedProviders
      ? "provider-not-allowed"
      : accountWideLimit || response.status === 429
        ? "rate-limited"
        : response.status === 401
          ? "invalid-api-key"
          : response.status === 402
            ? "account-or-billing-limit"
            : response.status >= 500
              ? "upstream-unavailable"
              : "request-rejected";
    // Provider/model restrictions may be specific to Nemotron. Give the
    // configured OpenRouter free-model router a chance before falling back.
    const stopFailover =
      response.status === 401 || response.status === 402 || accountWideLimit;
    throw new OpenRouterError(
      "OpenRouter request failed (" +
        response.status +
        (limitSource ? ", " + limitSource : "") +
        "): " +
        message,
      failureCode,
      stopFailover,
    );
  }

  const content = readContent(data);
  if (!content)
    throw new OpenRouterError(
      "OpenRouter returned no usable text content",
      "empty-response",
    );
  return content;
}

function readContent(data: unknown): string | null {
  if (!data || typeof data !== "object") return null;
  const choices = (data as { choices?: unknown }).choices;
  if (!Array.isArray(choices)) return null;
  const first = choices[0];
  if (!first || typeof first !== "object") return null;
  const message = (first as { message?: unknown }).message;
  if (!message || typeof message !== "object") return null;
  const content = (message as { content?: unknown }).content;
  return typeof content === "string" && content.trim() ? content.trim() : null;
}
