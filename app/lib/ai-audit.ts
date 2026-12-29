import "server-only";

// Free AI audit engine for /ai-audit (Markit Visible lead magnet).
// Asks the AI assistants a prospect's customer questions with live web search
// and their town set, reads who got named, and checks their website the way
// AI crawlers read it (raw HTML, robots.txt, schema).
//
// Engines run only when their key is set, and the page names only the engines
// that actually answered: ANTHROPIC_API_KEY (Claude), OPENAI_API_KEY (ChatGPT),
// GEMINI_API_KEY (Gemini). Model ids can be changed without a code edit.
// Same logic as the monthly tracker in Projects/markit-ai-visibility.

const env = (k: string) => process.env[k] ?? "";

export type AuditInput = { business: string; website: string; service: string; city: string; state: string };

export type EngineId = "chatgpt" | "gemini" | "claude";
export const ENGINE_LABEL: Record<EngineId, string> = { chatgpt: "ChatGPT", gemini: "Google Gemini", claude: "Claude" };

type Answer = { engine: EngineId; question: string; kind: "recommend" | "brand"; text: string; sources: string[]; error?: string };

export type AuditResult = {
  engines: EngineId[];
  questions: Array<{ question: string; kind: "recommend" | "brand"; byEngine: Partial<Record<EngineId, { named: boolean; position: number | null; others: string[] }>> }>;
  hits: number;
  total: number;
  instead: Array<{ name: string; count: number }>;
  described: Array<{ engine: EngineId; text: string }>;
  sources: string[];
  site: Array<{ label: string; ok: boolean; detail: string; fix: string }>;
  siteScore: number | null;
};

const domainOf = (u: string) =>
  (u || "").trim().toLowerCase().replace(/^https?:\/\//, "").replace(/^www\./, "").split(/[/?#:]/)[0] ?? "";

const norm = (s: string) =>
  (s || "")
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/\b(llc|inc|co|company|ltd|pllc|pc|the)\b/g, " ")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();

function isClient(name: string, input: AuditInput): boolean {
  const n = norm(name);
  const c = norm(input.business);
  if (!n || !c) return false;
  return n === c || (c.length > 5 && (n.includes(c) || c.includes(n)));
}

function mentioned(text: string, input: AuditInput): boolean {
  const t = ` ${norm(text)} `;
  const c = norm(input.business);
  if (c && t.includes(` ${c} `)) return true;
  const d = domainOf(input.website);
  return !!d && text.toLowerCase().includes(d);
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any -- vendor JSON, read defensively below
async function postJson(url: string, body: unknown, headers: Record<string, string>, ms = 40000): Promise<any> {
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...headers },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(ms),
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}: ${(await res.text()).slice(0, 300)}`);
  return res.json();
}

const TZ: Record<string, string> = {
  AZ: "America/Phoenix", CA: "America/Los_Angeles", WA: "America/Los_Angeles", OR: "America/Los_Angeles", NV: "America/Los_Angeles",
  CO: "America/Denver", UT: "America/Denver", NM: "America/Denver", ID: "America/Boise", MT: "America/Denver", WY: "America/Denver",
  TX: "America/Chicago", IL: "America/Chicago", MN: "America/Chicago", MO: "America/Chicago", WI: "America/Chicago", IA: "America/Chicago",
  OK: "America/Chicago", KS: "America/Chicago", NE: "America/Chicago", LA: "America/Chicago", AR: "America/Chicago", AL: "America/Chicago",
  MS: "America/Chicago", TN: "America/Chicago", ND: "America/Chicago", SD: "America/Chicago", HI: "Pacific/Honolulu", AK: "America/Anchorage",
};
const tzFor = (state: string) => TZ[state.trim().toUpperCase().slice(0, 2)] ?? "America/New_York";

async function askClaude(q: string, input: AuditInput): Promise<Omit<Answer, "question" | "kind">> {
  const loc = { type: "approximate", city: input.city, region: input.state, country: "US", timezone: tzFor(input.state) };
  const j = await postJson(
    "https://api.anthropic.com/v1/messages",
    {
      model: env("AI_AUDIT_CLAUDE_MODEL") || "claude-haiku-5-5",
      max_tokens: 1200,
      messages: [{ role: "user", content: q }],
      tools: [{ type: "web_search_20250305", name: "web_search", max_uses: 3, user_location: loc }],
    },
    { "x-api-key": env("ANTHROPIC_API_KEY"), "anthropic-version": "2023-06-01" },
  );
  const text: string[] = [];
  const sources: string[] = [];
  for (const b of j.content ?? []) {
    if (b.type === "text") {
      text.push(b.text ?? "");
      for (const c of b.citations ?? []) if (c.url) sources.push(c.url);
    }
  }
  return { engine: "claude", text: text.join(""), sources };
}

async function askOpenAI(q: string, input: AuditInput): Promise<Omit<Answer, "question" | "kind">> {
  const j = await postJson(
    "https://api.openai.com/v1/responses",
    {
      model: env("AI_AUDIT_OPENAI_MODEL") || "gpt-5.4-mini",
      input: q,
      tools: [{ type: "web_search", user_location: { type: "approximate", country: "US", city: input.city, region: input.state, timezone: tzFor(input.state) } }],
      tool_choice: "required",
    },
    { Authorization: `Bearer ${env("OPENAI_API_KEY")}` },
  );
  const text: string[] = [];
  const sources: string[] = [];
  for (const item of j.output ?? []) {
    if (item.type !== "message") continue;
    for (const c of item.content ?? []) {
      if (c.type !== "output_text") continue;
      text.push(c.text ?? "");
      for (const a of c.annotations ?? []) if (a.type === "url_citation" && a.url) sources.push(a.url);
    }
  }
  return { engine: "chatgpt", text: text.join("\n"), sources };
}

async function askGemini(q: string, input: AuditInput): Promise<Omit<Answer, "question" | "kind">> {
  const model = env("AI_AUDIT_GEMINI_MODEL") || "gemini-3.6-flash";
  const where = `${input.city}, ${input.state}`;
  const prompt = q.toLowerCase().includes(input.city.toLowerCase()) ? q : `${q}\n\n(I'm in ${where}.)`;
  const j = await postJson(
    `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
    { contents: [{ role: "user", parts: [{ text: prompt }] }], tools: [{ google_search: {} }] },
    { "x-goog-api-key": env("GEMINI_API_KEY") },
  );
  const cand = j.candidates?.[0] ?? {};
  const text = (cand.content?.parts ?? []).map((p: { text?: string }) => p.text ?? "").join("");
  const sources = (cand.groundingMetadata?.groundingChunks ?? [])
    .map((c: { web?: { title?: string } }) => c.web?.title ?? "")
    .filter((t: string) => t.includes("."));
  return { engine: "gemini", text, sources };
}

export function liveEngines(): EngineId[] {
  const out: EngineId[] = [];
  if (env("OPENAI_API_KEY")) out.push("chatgpt");
  if (env("GEMINI_API_KEY")) out.push("gemini");
  if (env("ANTHROPIC_API_KEY")) out.push("claude");
  return out;
}

const ASK: Record<EngineId, typeof askClaude> = { chatgpt: askOpenAI, gemini: askGemini, claude: askClaude };

/** One cheap call reads every answer and returns the businesses each one names. */
async function readAnswers(answers: Answer[], input: AuditInput): Promise<Array<{ businesses: string[]; description: string | null }>> {
  const fallback = answers.map((a) => ({ businesses: boldNames(a.text), description: null as string | null }));
  if (!env("ANTHROPIC_API_KEY")) return fallback;
  const blocks = answers.map((a, i) => `### ANSWER ${i}\n${a.text.slice(0, 5000)}`).join("\n\n");
  const prompt = `You read AI assistants' answers to local search questions. The business we track is "${input.business}" (${input.website || "no website given"}).
For each ANSWER, list every specific local business or practice it recommends or names, in the order they first appear. Leave out directories and platforms such as Yelp, Google, Angi, BBB, Thumbtack, Facebook, Reddit.
Also give the words the answer uses to describe the tracked business (max 25 words), or null if it doesn't describe it.
Return JSON only: {"answers":[{"i":0,"businesses":["..."],"description":null}]}

${blocks}`;
  try {
    const j = await postJson(
      "https://api.anthropic.com/v1/messages",
      { model: env("AI_AUDIT_READER_MODEL") || "claude-haiku-5-5", max_tokens: 2000, messages: [{ role: "user", content: prompt }] },
      { "x-api-key": env("ANTHROPIC_API_KEY"), "anthropic-version": "2023-06-01" },
      25000,
    );
    const raw = (j.content ?? []).map((b: { text?: string }) => b.text ?? "").join("");
    const m = raw.match(/\{[\s\S]*\}/);
    if (!m) return fallback;
    const parsed = JSON.parse(m[0]) as { answers?: Array<{ i: number; businesses?: string[]; description?: string | null }> };
    return answers.map((_, i) => {
      const r = parsed.answers?.find((x) => x.i === i);
      return r ? { businesses: (r.businesses ?? []).slice(0, 12), description: r.description ?? null } : fallback[i];
    });
  } catch {
    return fallback;
  }
}

function boldNames(text: string): string[] {
  const out = new Set<string>();
  for (const m of text.matchAll(/\*\*([^*\n]{3,80})\*\*/g)) out.add(m[1].replace(/[:\-–]+$/, "").trim());
  return [...out].slice(0, 12);
}

// ---------------------------------------------------------------- site check
const ANSWER_BOTS = ["OAI-SearchBot", "PerplexityBot", "Claude-SearchBot", "Googlebot", "Bingbot"];
const LOCAL_TYPE = /"@type"\s*:\s*(\[[^\]]*)?"(LocalBusiness|ProfessionalService|HomeAndConstructionBusiness|Dentist|LegalService|Attorney|MedicalBusiness|MedicalClinic|Physician|HealthAndBeautyBusiness|DaySpa|HVACBusiness|Plumber|Electrician|RoofingContractor|GeneralContractor|AccountingService|FinancialService|AutoRepair|Chiropractor|MovingCompany|HousePainter|Locksmith|PestControl|CleaningService|RealEstateAgent|InsuranceAgency|VeterinaryCare|Optician|BeautySalon|HairSalon|Restaurant|Store)"/;

function blockedBots(robots: string): string[] {
  // Minimal robots.txt reading: a group that disallows "/" for a bot (or for *
  // with no group of its own) blocks that bot.
  const groups: Array<{ agents: string[]; disallowAll: boolean }> = [];
  let cur: { agents: string[]; disallowAll: boolean } | null = null;
  let lastWasAgent = false;
  for (const raw of robots.split(/\r?\n/)) {
    const line = raw.split("#")[0].trim();
    const m = line.match(/^([a-z-]+)\s*:\s*(.*)$/i);
    if (!m) continue;
    const [, k, v] = m;
    if (k.toLowerCase() === "user-agent") {
      if (!cur || !lastWasAgent) {
        cur = { agents: [], disallowAll: false };
        groups.push(cur);
      }
      cur.agents.push(v.trim().toLowerCase());
      lastWasAgent = true;
    } else {
      lastWasAgent = false;
      if (cur && k.toLowerCase() === "disallow" && v.trim() === "/") cur.disallowAll = true;
    }
  }
  return ANSWER_BOTS.filter((bot) => {
    const own = groups.find((g) => g.agents.includes(bot.toLowerCase()));
    const g = own ?? groups.find((x) => x.agents.includes("*"));
    return !!g?.disallowAll;
  });
}

async function fetchText(url: string, ms = 9000): Promise<{ ok: boolean; status: number; url: string; text: string }> {
  try {
    const r = await fetch(url, {
      headers: { "User-Agent": "Mozilla/5.0 (compatible; MarkitAIAudit/1.0; +https://markiting.agency/ai-audit)" },
      redirect: "follow",
      signal: AbortSignal.timeout(ms),
      cache: "no-store",
    });
    return { ok: r.ok, status: r.status, url: r.url, text: (await r.text()).slice(0, 600000) };
  } catch {
    return { ok: false, status: 0, url, text: "" };
  }
}

export async function siteCheck(input: AuditInput): Promise<AuditResult["site"]> {
  const d = domainOf(input.website);
  if (!d) return [];
  const base = `https://${d}`;
  const [home, robotsRes] = await Promise.all([fetchText(base), fetchText(`${base}/robots.txt`, 6000)]);
  const checks: AuditResult["site"] = [];
  if (!home.ok) {
    checks.push({ label: "Your website loads", ok: false, detail: `We couldn't load ${d}.`, fix: "Get the site loading over https first. Nothing else counts until it does." });
    return checks;
  }
  const html = home.text;
  checks.push({ label: "Secure connection (https)", ok: home.url.startsWith("https://"), detail: home.url, fix: "Turn on SSL and send all visitors to the https version." });
  const blocked = robotsRes.ok ? blockedBots(robotsRes.text) : [];
  checks.push({
    label: "AI assistants are allowed to read your site",
    ok: blocked.length === 0,
    detail: blocked.length ? `Blocked: ${blocked.join(", ")}` : "Your robots.txt lets the AI search crawlers in.",
    fix: "Remove the robots.txt rules that block these crawlers.",
  });
  const body = html.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/gi, " ").replace(/<[^>]+>/g, " ");
  const words = body.split(/\s+/).filter((w) => /[a-z]/i.test(w)).length;
  checks.push({
    label: "Your page text is readable without scripts",
    ok: words >= 250,
    detail: `${words} words in the page before any scripts run.`,
    fix: "Most AI crawlers don't run scripts. Build the page so the text is in the HTML.",
  });
  checks.push({
    label: "Your business details are marked up for machines",
    ok: LOCAL_TYPE.test(html),
    detail: LOCAL_TYPE.test(html) ? "Business schema found." : "No business schema on your home page.",
    fix: "Add LocalBusiness schema with your name, address, phone, hours and service area.",
  });
  const title = (html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1] ?? "").trim();
  const h1 = (html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i)?.[1] ?? "").replace(/<[^>]+>/g, " ").trim();
  const city = input.city.toLowerCase();
  checks.push({
    label: "Your home page says what you do and where",
    ok: !!city && `${title} ${h1}`.toLowerCase().includes(city),
    detail: `Title: "${title.slice(0, 90)}"`,
    fix: "Put your main service and your town in the page title and main headline.",
  });
  checks.push({
    label: "You answer customer questions on the site",
    ok: /FAQPage|frequently asked|faq/i.test(html),
    detail: /FAQPage|frequently asked|faq/i.test(html) ? "Question and answer content found." : "No questions and answers found on your home page.",
    fix: "Add the real questions customers ask, like price, timing and areas, with short clear answers.",
  });
  return checks;
}

// ---------------------------------------------------------------- run
/** Picks "a" or "an" from the first letter: a roofer, an orthodontist. */
export function withArticle(noun: string): string {
  const n = noun.trim();
  if (/^(a|an|the)\s/i.test(n)) return n;
  return (/^[aeiou]/i.test(n) ? "an " : "a ") + n;
}

export async function runAudit(input: AuditInput): Promise<AuditResult> {
  const engines = liveEngines();
  const qs: Array<{ question: string; kind: "recommend" | "brand" }> = [
    { question: `Who's the best ${input.service} in ${input.city}, ${input.state}?`, kind: "recommend" },
    { question: `I need ${withArticle(input.service)} near ${input.city}, ${input.state}. Who do you recommend?`, kind: "recommend" },
    { question: `What do people say about ${input.business} in ${input.city}, ${input.state}?`, kind: "brand" },
  ];
  const jobs = qs.flatMap((q) => engines.map((e) => ({ ...q, engine: e })));
  const [answers, site] = await Promise.all([
    Promise.all(
      jobs.map(async (j): Promise<Answer> => {
        try {
          return { ...(await ASK[j.engine](j.question, input)), question: j.question, kind: j.kind };
        } catch (err) {
          return { engine: j.engine, question: j.question, kind: j.kind, text: "", sources: [], error: String(err).slice(0, 200) };
        }
      }),
    ),
    siteCheck(input),
  ]);
  const good = answers.filter((a) => a.text && !a.error);
  const read = await readAnswers(good, input);

  const questions: AuditResult["questions"] = qs.map((q) => ({ ...q, byEngine: {} }));
  const instead = new Map<string, { name: string; count: number }>();
  const described: AuditResult["described"] = [];
  const sourceCount = new Map<string, number>();
  let hits = 0;
  let total = 0;
  good.forEach((a, i) => {
    const { businesses, description } = read[i];
    const named = mentioned(a.text, input) || businesses.some((b) => isClient(b, input));
    const pos = businesses.findIndex((b) => isClient(b, input));
    const others = businesses.filter((b) => !isClient(b, input));
    const q = questions.find((x) => x.question === a.question)!;
    q.byEngine[a.engine] = { named, position: pos >= 0 ? pos + 1 : null, others: others.slice(0, 3) };
    if (a.kind === "recommend") {
      total++;
      if (named) hits++;
      for (const o of others) {
        const k = norm(o);
        if (!k) continue;
        const cur = instead.get(k) ?? { name: o, count: 0 };
        cur.count++;
        instead.set(k, cur);
      }
    } else if (description) {
      described.push({ engine: a.engine, text: description });
    }
    for (const s of new Set(a.sources.map(domainOf).filter(Boolean))) sourceCount.set(s, (sourceCount.get(s) ?? 0) + 1);
  });

  // Every assistant call failed: never show a real business a 0-answer result.
  if (total === 0) {
    throw new Error("no usable answers: " + answers.map((a) => a.error ?? "empty").join(" | ").slice(0, 300));
  }

  const scored = site.length;
  return {
    engines: [...new Set(good.map((a) => a.engine))],
    questions,
    hits,
    total,
    instead: [...instead.values()].sort((a, b) => b.count - a.count).slice(0, 6),
    described,
    sources: [...sourceCount.entries()].sort((a, b) => b[1] - a[1]).slice(0, 6).map(([d]) => d),
    site,
    siteScore: scored ? Math.round((100 * site.filter((c) => c.ok).length) / scored) : null,
  };
}
