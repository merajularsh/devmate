import Anthropic from "@anthropic-ai/sdk";

const client = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

const SYSTEM_PROMPT = `You are a senior software engineer doing a code review.
Analyze the code the user sends and respond with ONLY valid JSON (no markdown, no backticks) in this exact shape:
{
  "language": "detected programming language",
  "summary": "2-3 sentence plain-English explanation of what the code does",
  "issues": [
    { "line": number or null, "severity": "high" | "medium" | "low", "problem": "what is wrong", "fix": "how to fix it" }
  ],
  "improvedCode": "the full corrected version of the code"
}
Severity guide: high = bugs, crashes, security holes; medium = performance or bad practice; low = style and readability.
If there are no issues, return an empty issues array. If the input is not code, set language to "unknown" and explain in summary.`;

// ---- Rate limit: max 20 reviews per hour from the same visitor (IP address) ----
const LIMIT = 20;
const WINDOW_MS = 60 * 60 * 1000; // 1 hour
const visits = new Map<string, number[]>();

function getIp(req: Request) {
  // Vercel puts the visitor's real IP first in this header
  const forwarded = req.headers.get("x-forwarded-for");
  return forwarded?.split(",")[0].trim() || req.headers.get("x-real-ip") || "unknown";
}

// Returns how many minutes the visitor must wait, or 0 if they can review now
function minutesToWait(ip: string) {
  const now = Date.now();
  const recent = (visits.get(ip) || []).filter((t) => now - t < WINDOW_MS);

  if (recent.length >= LIMIT) {
    visits.set(ip, recent);
    return Math.ceil((recent[0] + WINDOW_MS - now) / 60000);
  }

  recent.push(now);
  visits.set(ip, recent);

  // Keep memory small: forget visitors who have been quiet for an hour
  if (visits.size > 5000) {
    for (const [key, times] of visits) {
      if (times.every((t) => now - t >= WINDOW_MS)) visits.delete(key);
    }
  }
  return 0;
}

export async function POST(req: Request) {
  try {
    const wait = minutesToWait(getIp(req));
    if (wait > 0) {
      return Response.json(
        { error: `You've reached the limit of ${LIMIT} reviews per hour. Please try again in ${wait} minute${wait === 1 ? "" : "s"}.` },
        { status: 429 }
      );
    }

    const { code, language } = await req.json();

    if (!code || typeof code !== "string" || code.trim().length === 0) {
      return Response.json({ error: "Please paste some code." }, { status: 400 });
    }
    if (code.length > 8000) {
      return Response.json({ error: "Code is too long (max 8000 characters)." }, { status: 400 });
    }

    const message = await client.messages.create({
      model: "claude-haiku-4-5-20251001",
      max_tokens: 4000,
      temperature: 0.2,
      system: SYSTEM_PROMPT,
      messages: [
        {
          role: "user",
          content: `Language hint: ${language || "auto-detect"}\n\nCode:\n${code}`,
        },
      ],
    });

    const block = message.content[0];
    const text = block.type === "text" ? block.text : "";
    const cleaned = text.replace(/`{3}(?:json)?/g, "").trim();

    const review = JSON.parse(cleaned);
    return Response.json(review);
  } catch (error) {
    console.error("Review error details:", error);
    return Response.json(
      { error: `Review failed: ${error instanceof Error ? error.message : "Unknown error"}` },
      { status: 500 }
    );
  }
}
