// Local proxy server — keeps your Anthropic API key out of the browser.
import express from "express";
import dotenv from "dotenv";

dotenv.config();

const app = express();
app.use(express.json());

const PORT = process.env.PORT || 3001;
const API_KEY = process.env.ANTHROPIC_API_KEY;

function buildPrompt(city) {
  const scope =
    city === "All of Australia"
      ? "across Australia (cover at least Sydney, Melbourne, Brisbane, Perth and Adelaide if data exists)"
      : `in and around ${city}, Australia`;
  return `You are the data engine for a McDonald's ice-cream-machine outage tracker.

Task: Use web search to check mcbroken.com (the live McDonald's ice cream machine tracker, which covers Australia) and any very recent reports, to find McDonald's locations with BROKEN (non-working) ice cream machines ${scope} right now.

Rules:
- Only report locations/statistics you actually found via search. Do not invent specific store names.
- If you can only find city-level percentages rather than individual stores, that is fine — return the percentages and leave "locations" arrays empty.
- If the data is stale or unavailable, say so in "data_quality".

Respond with ONLY a raw JSON object, no markdown fences, no preamble, exactly this shape:
{
  "as_of": "short string describing recency of the data",
  "data_quality": "one sentence on how reliable/complete this snapshot is",
  "overall_broken_pct": <number or null>,
  "cities": [
    {
      "city": "string",
      "broken_pct": <number or null>,
      "broken_count": <number or null>,
      "total_tracked": <number or null>,
      "locations": [ { "name": "string", "area": "string" } ]
    }
  ],
  "note": "one friendly sentence summarising the situation"
}`;
}

app.post("/api/check", async (req, res) => {
  if (!API_KEY) {
    return res.status(500).json({
      error: "ANTHROPIC_API_KEY is not set. Copy .env.example to .env and add your key.",
    });
  }
  const city = req.body?.city || "All of Australia";

  try {
    const upstream = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": API_KEY,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model: "claude-sonnet-4-6",
        max_tokens: 1500,
        messages: [{ role: "user", content: buildPrompt(city) }],
        tools: [{ type: "web_search_20250305", name: "web_search" }],
      }),
    });

    const data = await upstream.json();
    if (data.error) {
      return res.status(502).json({ error: data.error.message || "Anthropic API error" });
    }

    const text = (data.content || [])
      .filter((b) => b.type === "text")
      .map((b) => b.text)
      .join("\n");
    const clean = text.replace(/```json|```/g, "").trim();
    const start = clean.indexOf("{");
    const end = clean.lastIndexOf("}");
    if (start === -1 || end === -1) {
      return res.status(502).json({ error: "Model response contained no JSON." });
    }
    res.json(JSON.parse(clean.slice(start, end + 1)));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.listen(PORT, () => {
  console.log(`Proxy running on http://localhost:${PORT}`);
});
