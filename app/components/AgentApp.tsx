"use client";

import { useCallback, useEffect, useState } from "react";

type ScheduledItem = {
  id: string;
  platform: string;
  content: string;
  scheduledFor: string;
};

const STORAGE_KEY = "social-agent-schedule";

type StepIndex = 0 | 1 | 2 | 3;

/** Rotating Ex. lines: mix of everyday life, lifting/bodybuilding, and next-gen tech in plain English. */
const RESEARCH_TOPIC_EXAMPLES = [
  "easy weeknight dinners my family actually eats",
  "training for my first 5K starting from the couch",
  "what I wish I'd known before adopting a dog from the shelter",
  "saving money on groceries without extreme couponing",
  "road trip ideas when you're on a tight budget",
  "sleep tips that helped me without extra medication",
  "helping my parents with phones and apps without the fights",
  "what grew (and died) on my tiny balcony garden",
  "picking up an instrument again as an adult",
  "why I started therapy and what surprised me",
  "teaching kids about money in normal daily moments",
  "a local shop or café I love and why it matters",
  "juggling work while helping aging parents",
  "noisy neighbors and what worked before I lost my cool",
  "buying a used car for the first time and mistakes I dodged",
  "meal prep that isn't the same boring food every week",
  "flu season habits that actually helped our house",
  "simple walks and hikes worth doing near home",
  "staying close to friends after everyone moved away",
  "home workouts with no gym and almost no gear",
  "when your kid starts school and what nobody warned us about",
  "date nights that don't cost a fortune",
  "being there for a friend who got laid off",
  "holiday stress and how we slowed everything down",
  "downsizing our place and what we gained",
  "making friends after moving to a new town",
  "a book that changed how I think about money",
  "stepping back from comparing myself on social media",
  "joining a rec league when you're out of shape",
  "cooking for picky eaters without nightly battles",
  "our low-phone family game night tradition",
  "volunteering for an hour with simple ways to help nearby",
  "credit scores explained the way I finally understood them",
  "cool nature or science facts I tell my kids",
  "keeping peace across in-laws, stepfamilies, and blended homes",
  "used cars people trust when you can't spend much",
  "throwing a kid's birthday party without going broke",
  "skincare and makeup for real life, not influencer perfection",
  "first job interview and what calmed my nerves",
  "renters' rights stuff I learned the expensive way",
  "houseplants when you usually kill everything green",
  "organizing one messy closet instead of the whole house",
  "kind things I noticed strangers do in my neighborhood",
  "getting through a tough breakup with your dignity",
  "planning a small wedding or courthouse day our way",
  "why we chose public transit over a second car",
  "fun free things to do in my city this weekend",
  "my first serious year in the gym and what actually stuck",
  "eating enough to grow muscle without living in the kitchen",
  "cutting fat for summer without feeling weak at the gym",
  "gym anxiety on the free-weight floor as a total beginner",
  "protein on a budget and what I buy every week",
  "sleep and recovery when I'm lifting heavy four days a week",
  "ego lifting vs smart reps and injuries I dodged",
  "push pull legs vs bro split and what fit my real schedule",
  "bulking mistakes I won't repeat",
  "tracking workouts without obsessing over every number",
  "how ChatGPT or AI assistants save me real time week to week",
  "electric car life after one year, range worry vs reality",
  "smart-home devices that earned their spot (and ones I returned)",
  "how I explain AI images and deepfake risks to my family",
  "folding phones, watches, and wearables, hype vs daily use",
  "quantum computers in plain English, what they are and aren't",
  "space news this month and why it matters for regular people",
  "robots and jobs with a calm take without sci-fi panic",
  "better batteries and home solar and what's getting cheaper soon",
  "brain-computer headlines, science fiction vs lab reality today",
  "laundry and dishes when you're always one day behind",
  "a morning routine that takes under fifteen minutes",
  "finding a good doctor or dentist after a move",
  "meal kits vs cooking from scratch and what we learned on cost",
  "podcasts or audiobooks that got me through long commutes",
  "my honest take on meal timing and intermittent fasting",
  "leg day excuses I finally stopped making",
  "supplements that helped vs money I wasted",
];

/** Sentence-style: capitalize the first character of each Ex. line (e.g. "easy..." → "Easy..."). */
function capitalizeExExample(s: string): string {
  if (!s) return s;
  const c0 = s[0];
  if (c0 >= "a" && c0 <= "z") return c0.toUpperCase() + s.slice(1);
  return s;
}

export default function AgentApp() {
  const [topic, setTopic] = useState("");
  const [topicExample, setTopicExample] = useState(() =>
    capitalizeExExample(RESEARCH_TOPIC_EXAMPLES[0]),
  );
  const [brief, setBrief] = useState("");
  const [researchLoading, setResearchLoading] = useState(false);
  const [researchError, setResearchError] = useState("");

  const [platform, setPlatform] = useState("LinkedIn");
  const [tone, setTone] = useState("Professional, approachable");
  const [writerNotes, setWriterNotes] = useState("");
  const [draft, setDraft] = useState("");
  const [draftLoading, setDraftLoading] = useState(false);
  const [draftError, setDraftError] = useState("");

  const [scheduleList, setScheduleList] = useState<ScheduledItem[]>([]);
  const [schedDate, setSchedDate] = useState("");
  const [schedTime, setSchedTime] = useState("");

  const [lastPost, setLastPost] = useState("");
  const [engagement, setEngagement] = useState("");
  const [reaction, setReaction] = useState("mixed");
  const [analyticsTone, setAnalyticsTone] = useState("Professional");
  const [adaptOut, setAdaptOut] = useState("");
  const [adaptLoading, setAdaptLoading] = useState(false);
  const [adaptError, setAdaptError] = useState("");

  const [step, setStep] = useState<StepIndex>(0);

  const [tiktokLinked, setTiktokLinked] = useState<boolean | null>(null);
  const [tiktokNotice, setTiktokNotice] = useState("");

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) setScheduleList(JSON.parse(raw) as ScheduledItem[]);
    } catch {
      /* ignore */
    }
  }, []);

  useEffect(() => {
    const i = Math.floor(Math.random() * RESEARCH_TOPIC_EXAMPLES.length);
    setTopicExample(capitalizeExExample(RESEARCH_TOPIC_EXAMPLES[i]));
  }, []);

  useEffect(() => {
    fetch("/api/auth/tiktok/status")
      .then((r) => r.json() as Promise<{ connected?: boolean }>)
      .then((d) => setTiktokLinked(Boolean(d.connected)))
      .catch(() => setTiktokLinked(null));
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const p = new URLSearchParams(window.location.search);
    if (p.get("tiktok_connected")) {
      setTiktokNotice("TikTok account connected. You can call posting APIs from the server next.");
      setTiktokLinked(true);
      window.history.replaceState({}, "", window.location.pathname);
    }
    const err = p.get("tiktok_error");
    if (err) {
      setTiktokNotice(`TikTok: ${decodeURIComponent(err)}`);
      window.history.replaceState({}, "", window.location.pathname);
    }
  }, []);

  const persistSchedule = useCallback((next: ScheduledItem[]) => {
    setScheduleList(next);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  }, []);

  function parseApiJson<T extends Record<string, unknown>>(
    res: Response,
    text: string,
  ): T {
    try {
      return JSON.parse(text) as T;
    } catch {
      if (text.trimStart().startsWith("<")) {
        throw new Error(
          "Server returned a web page instead of JSON. Check the terminal running `next dev` for compile errors, then refresh.",
        );
      }
      throw new Error(
        `Bad response (${res.status}): ${text.slice(0, 280)}${text.length > 280 ? "…" : ""}`,
      );
    }
  }

  async function runResearch() {
    setResearchError("");
    setResearchLoading(true);
    try {
      const res = await fetch("/api/research", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ topic }),
      });
      const text = await res.text();
      const data = parseApiJson<{ error?: string; brief?: string }>(res, text);
      if (!res.ok) throw new Error(data.error || "Request failed");
      if (typeof data.brief !== "string") throw new Error("No brief in response.");
      setBrief(data.brief);
    } catch (e) {
      setResearchError(e instanceof Error ? e.message : "Something went wrong");
    } finally {
      setResearchLoading(false);
    }
  }

  async function runDraft() {
    setDraftError("");
    setDraftLoading(true);
    try {
      const res = await fetch("/api/draft", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          brief: writerNotes || brief,
          platform,
          tone,
        }),
      });
      const text = await res.text();
      const data = parseApiJson<{ error?: string; draft?: string }>(res, text);
      if (!res.ok) throw new Error(data.error || "Request failed");
      if (typeof data.draft !== "string") throw new Error("No draft in response.");
      setDraft(data.draft);
    } catch (e) {
      setDraftError(e instanceof Error ? e.message : "Something went wrong");
    } finally {
      setDraftLoading(false);
    }
  }

  async function runAdapt() {
    setAdaptError("");
    setAdaptLoading(true);
    try {
      const n = parseFloat(engagement.replace(/%/g, ""));
      const res = await fetch("/api/adapt-tone", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          lastPost,
          engagementPercent: Number.isFinite(n) ? n : undefined,
          reaction,
          currentTone: analyticsTone,
        }),
      });
      const text = await res.text();
      const data = parseApiJson<{ error?: string; analysis?: string }>(res, text);
      if (!res.ok) throw new Error(data.error || "Request failed");
      if (typeof data.analysis !== "string") throw new Error("No analysis in response.");
      setAdaptOut(data.analysis);
    } catch (e) {
      setAdaptError(e instanceof Error ? e.message : "Something went wrong");
    } finally {
      setAdaptLoading(false);
    }
  }

  function addToSchedule() {
    const text = draft.trim();
    if (!text) return;
    if (!schedDate || !schedTime) return;
    const scheduledFor = new Date(`${schedDate}T${schedTime}`).toISOString();
    const item: ScheduledItem = {
      id: crypto.randomUUID(),
      platform,
      content: text,
      scheduledFor,
    };
    persistSchedule([...scheduleList, item].sort((a, b) => a.scheduledFor.localeCompare(b.scheduledFor)));
  }

  function removeScheduled(id: string) {
    persistSchedule(scheduleList.filter((x) => x.id !== id));
  }

  function goToWriteWithBrief() {
    setWriterNotes(brief);
    setStep(1);
  }

  return (
    <div className="min-h-full text-stone-900">
      <header className="border-b border-stone-800/70 bg-gradient-to-b from-stone-950 via-[#2a1812] to-stone-950 shadow-md shadow-black/25">
        <div className="mx-auto flex max-w-5xl flex-col items-center px-4 py-5 text-center sm:py-6">
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-orange-200/65">
            Local · Ollama
          </p>
          <h1 className="mt-1.5 text-2xl font-semibold tracking-tight text-orange-50 sm:text-[1.65rem]">
            Your Social Agent
          </h1>
          <p className="mt-2.5 max-w-md text-sm leading-relaxed text-orange-100/80">
            Start with an idea... end with a post lined up to go live!
          </p>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-8">
        <div className="min-h-[min(70vh,52rem)] space-y-4">
        {step === 0 && (
        <section id="section-research" className="space-y-4" aria-labelledby="step-research-heading">
            <h2 id="step-research-heading" className="text-lg font-medium text-stone-900">
              Research a topic
            </h2>
            <p className="text-sm text-stone-600">
              Type what you want to post about, and I&apos;ll dive deep for you.
            </p>
            <div className="flex flex-col gap-2 sm:flex-row sm:items-stretch sm:gap-3">
              <input
                type="text"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder={`Ex. ${topicExample}…`}
                className="min-w-0 flex-1 rounded-xl border border-orange-400/40 bg-orange-200/35 backdrop-blur-sm px-4 py-3 text-stone-900 shadow-sm shadow-orange-950/10 placeholder:text-stone-500 focus:border-orange-500/55 focus:outline-none focus:ring-2 focus:ring-orange-300/25"
              />
              <button
                type="button"
                onClick={() => setTopic(topicExample)}
                disabled={researchLoading}
                className="shrink-0 rounded-xl border border-orange-400/55 bg-orange-300/40 px-4 py-3 text-sm font-semibold text-orange-950 shadow-sm shadow-orange-200/40 transition hover:bg-orange-300/60 disabled:cursor-not-allowed disabled:opacity-40 sm:px-5"
              >
                Use this Ex.
              </button>
            </div>
            <button
              type="button"
              disabled={researchLoading || !topic.trim()}
              onClick={runResearch}
              className="rounded-xl bg-gradient-to-r from-amber-400 via-orange-400 to-rose-400 px-5 py-2.5 text-sm font-semibold text-slate-950 shadow-md shadow-orange-500/20 transition hover:brightness-110 disabled:opacity-40 disabled:hover:brightness-100"
            >
              {researchLoading ? "Researching…" : "Run research (if needed)"}
            </button>
            {researchError && <p className="text-sm text-rose-700">{researchError}</p>}
            <label className="block text-sm font-medium text-stone-800">Brief</label>
            <textarea
              value={brief}
              onChange={(e) => setBrief(e.target.value)}
              rows={14}
              placeholder="Your brief will show up here. You can edit it before writing."
              className="w-full rounded-xl border border-orange-400/40 bg-orange-200/40 px-4 py-3 font-sans text-sm leading-relaxed text-stone-800 antialiased shadow-sm shadow-orange-950/10 placeholder:text-stone-500 focus:border-orange-500/55 focus:outline-none focus:ring-2 focus:ring-orange-300/25"
            />
            <div className="flex flex-col gap-2">
              <button
                type="button"
                disabled={!brief.trim()}
                onClick={goToWriteWithBrief}
                style={{ color: "#000000" }}
                className="border-0 bg-transparent p-0 text-left text-sm font-semibold underline-offset-2 hover:underline disabled:cursor-not-allowed disabled:opacity-40"
              >
                Use this in Write →
              </button>
              <p className="text-sm text-stone-600">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="font-medium text-orange-900/90 underline-offset-2 hover:underline"
                >
                  Skip research and go to Write →
                </button>
              </p>
            </div>
        </section>
        )}

        {step === 1 && (
        <section id="section-write" className="space-y-4" aria-labelledby="step-write-heading">
            <h2 id="step-write-heading" className="text-lg font-medium text-stone-900">
              Write a post
            </h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-sm font-medium text-stone-800">Platform</label>
                <select
                  value={platform}
                  onChange={(e) => setPlatform(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-orange-400/40 bg-orange-200/35 backdrop-blur-sm px-4 py-2.5 text-stone-900 shadow-sm shadow-orange-950/10 focus:border-orange-500/55 focus:outline-none focus:ring-2 focus:ring-orange-300/25"
                >
                  <option>LinkedIn</option>
                  <option>X (Twitter)</option>
                  <option>Instagram</option>
                  <option>Threads</option>
                  <option>Facebook</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-stone-800">Tone</label>
                <input
                  type="text"
                  value={tone}
                  onChange={(e) => setTone(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-orange-400/40 bg-orange-200/35 backdrop-blur-sm px-4 py-2.5 text-stone-900 shadow-sm shadow-orange-950/10 placeholder:text-stone-500 focus:border-orange-500/55 focus:outline-none focus:ring-2 focus:ring-orange-300/25"
                  placeholder="How should it sound?"
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-stone-800">Brief / notes for this post</label>
              <textarea
                value={writerNotes}
                onChange={(e) => setWriterNotes(e.target.value)}
                rows={8}
                placeholder="Paste from Research or type your own bullets."
                className="mt-1 w-full rounded-xl border border-orange-400/40 bg-orange-200/40 px-4 py-3 text-sm text-stone-800 shadow-sm shadow-orange-950/10 placeholder:text-stone-500 focus:border-orange-500/55 focus:outline-none focus:ring-2 focus:ring-orange-300/25"
              />
            </div>
            <button
              type="button"
              disabled={draftLoading || !(writerNotes.trim() || brief.trim())}
              onClick={runDraft}
              className="rounded-xl bg-gradient-to-r from-amber-400 via-orange-400 to-rose-400 px-5 py-2.5 text-sm font-semibold text-slate-950 shadow-md shadow-orange-500/20 transition hover:brightness-110 disabled:opacity-40 disabled:hover:brightness-100"
            >
              {draftLoading ? "Writing…" : "Generate draft"}
            </button>
            {draftError && <p className="text-sm text-rose-700">{draftError}</p>}
            <label className="block text-sm font-medium text-stone-800">Draft</label>
            <textarea
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              rows={12}
              className="w-full rounded-xl border border-orange-400/40 bg-orange-200/40 px-4 py-3 text-sm leading-relaxed text-stone-800 shadow-sm shadow-orange-950/10 focus:border-orange-500/55 focus:outline-none focus:ring-2 focus:ring-orange-300/25"
            />
            <div className="flex flex-col gap-3 border-t border-orange-400/25 pt-6 sm:flex-row sm:items-center sm:justify-between">
              <button
                type="button"
                onClick={() => setStep(0)}
                className="text-sm font-semibold text-stone-700 underline-offset-2 hover:underline"
              >
                ← Back to Research
              </button>
              <button
                type="button"
                onClick={() => setStep(2)}
                className="rounded-xl bg-gradient-to-r from-amber-400 via-orange-400 to-rose-400 px-5 py-2.5 text-sm font-semibold text-slate-950 shadow-md shadow-orange-500/20 transition hover:brightness-110"
              >
                Continue to Schedule →
              </button>
            </div>
        </section>
        )}

        {step === 2 && (
        <section id="section-schedule" className="space-y-6" aria-labelledby="step-schedule-heading">
            <h2 id="step-schedule-heading" className="text-lg font-medium text-stone-900">
              Schedule
            </h2>
            <p className="text-sm text-stone-600">
              Saves on this device only. When you connect real social accounts later, this list can drive auto-posting.
            </p>
            <div className="rounded-2xl border border-orange-400/40 bg-gradient-to-br from-orange-300/30 via-orange-200/35 to-rose-200/25 p-4 shadow-md shadow-orange-900/12 sm:p-5">
              <p className="text-sm font-medium text-stone-800">Add current draft</p>
              <div className="mt-3 flex flex-wrap gap-3">
                <input
                  type="date"
                  value={schedDate}
                  onChange={(e) => setSchedDate(e.target.value)}
                  className="rounded-xl border border-orange-400/40 bg-orange-200/40 px-3 py-2 text-sm text-stone-900 shadow-sm shadow-orange-950/10 [color-scheme:light]"
                />
                <input
                  type="time"
                  value={schedTime}
                  onChange={(e) => setSchedTime(e.target.value)}
                  className="rounded-xl border border-orange-400/40 bg-orange-200/40 px-3 py-2 text-sm text-stone-900 shadow-sm shadow-orange-950/10 [color-scheme:light]"
                />
                <button
                  type="button"
                  onClick={addToSchedule}
                  disabled={!draft.trim() || !schedDate || !schedTime}
                  className="rounded-xl border border-orange-400/55 bg-orange-300/40 px-4 py-2 text-sm font-medium text-orange-950 shadow-sm shadow-orange-200/40 hover:bg-orange-300/60 disabled:opacity-40"
                >
                  Add to queue
                </button>
              </div>
            </div>
            <ul className="space-y-3">
              {scheduleList.length === 0 && (
                <li className="rounded-xl border border-dashed border-orange-400/40 bg-orange-200/20 py-10 text-center text-sm text-stone-600">
                  Nothing scheduled yet. Write a draft, pick date and time, then add it here.
                </li>
              )}
              {scheduleList.map((item) => (
                <li
                  key={item.id}
                  className="flex flex-col gap-2 rounded-xl border border-orange-400/40 bg-orange-200/32 p-4 shadow-sm shadow-orange-900/10 sm:flex-row sm:items-start sm:justify-between"
                >
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-medium uppercase tracking-wide text-orange-800">{item.platform}</p>
                    <p className="mt-1 text-xs text-stone-500">
                      {new Date(item.scheduledFor).toLocaleString()}
                    </p>
                    <p className="mt-2 whitespace-pre-wrap text-sm text-stone-800">{item.content}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeScheduled(item.id)}
                    className="shrink-0 text-sm text-rose-700 hover:text-rose-800"
                  >
                    Remove
                  </button>
                </li>
              ))}
            </ul>
            <div className="flex flex-col gap-3 border-t border-orange-400/25 pt-6 sm:flex-row sm:items-center sm:justify-between">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="text-sm font-semibold text-stone-700 underline-offset-2 hover:underline"
              >
                ← Back to Write
              </button>
              <button
                type="button"
                onClick={() => setStep(3)}
                className="rounded-xl bg-gradient-to-r from-amber-400 via-orange-400 to-rose-400 px-5 py-2.5 text-sm font-semibold text-slate-950 shadow-md shadow-orange-500/20 transition hover:brightness-110"
              >
                Continue to Adapt tone →
              </button>
            </div>
        </section>
        )}

        {step === 3 && (
        <section id="section-adapt" className="space-y-4" aria-labelledby="step-adapt-heading">
            <h2 id="step-adapt-heading" className="text-lg font-medium text-stone-900">
              Adapt tone from performance
            </h2>
            <p className="text-sm text-stone-600">
              Enter rough numbers from your analytics screen. The model suggests how to shift tone and rewrites your
              post as an example.
            </p>
            <div>
              <label className="block text-sm font-medium text-stone-800">Last post (paste full text)</label>
              <textarea
                value={lastPost}
                onChange={(e) => setLastPost(e.target.value)}
                rows={6}
                className="mt-1 w-full rounded-xl border border-orange-400/40 bg-orange-200/40 px-4 py-3 text-sm text-stone-800 shadow-sm shadow-orange-950/10 focus:border-orange-500/55 focus:outline-none focus:ring-2 focus:ring-orange-300/25"
              />
            </div>
            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label className="block text-sm font-medium text-stone-800">Engagement % (optional)</label>
                <input
                  type="text"
                  value={engagement}
                  onChange={(e) => setEngagement(e.target.value)}
                  placeholder="e.g. 3.2"
                  className="mt-1 w-full rounded-xl border border-orange-400/40 bg-orange-200/35 backdrop-blur-sm px-4 py-2.5 text-stone-900 shadow-sm shadow-orange-950/10 placeholder:text-stone-500 focus:border-orange-500/55 focus:outline-none focus:ring-2 focus:ring-orange-300/25"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-stone-800">Audience vibe</label>
                <select
                  value={reaction}
                  onChange={(e) => setReaction(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-orange-400/40 bg-orange-200/35 backdrop-blur-sm px-4 py-2.5 text-stone-900 shadow-sm shadow-orange-950/10 focus:border-orange-500/55 focus:outline-none focus:ring-2 focus:ring-orange-300/25"
                >
                  <option value="positive">Mostly positive</option>
                  <option value="mixed">Mixed</option>
                  <option value="quiet">Quiet / low comments</option>
                  <option value="negative">Pushback or negative</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-stone-800">Tone you used</label>
                <input
                  type="text"
                  value={analyticsTone}
                  onChange={(e) => setAnalyticsTone(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-orange-400/40 bg-orange-200/35 backdrop-blur-sm px-4 py-2.5 text-stone-900 shadow-sm shadow-orange-950/10 focus:border-orange-500/55 focus:outline-none focus:ring-2 focus:ring-orange-300/25"
                />
              </div>
            </div>
            <button
              type="button"
              disabled={adaptLoading || !lastPost.trim()}
              onClick={runAdapt}
              className="rounded-xl bg-gradient-to-r from-amber-400 via-orange-400 to-rose-400 px-5 py-2.5 text-sm font-semibold text-slate-950 shadow-md shadow-orange-500/20 transition hover:brightness-110 disabled:opacity-40 disabled:hover:brightness-100"
            >
              {adaptLoading ? "Thinking…" : "Suggest tone + rewrite"}
            </button>
            {adaptError && <p className="text-sm text-rose-700">{adaptError}</p>}
            <div className="rounded-xl border border-orange-400/40 bg-orange-200/38 p-4 shadow-inner shadow-orange-900/10">
              <pre className="whitespace-pre-wrap font-sans text-sm leading-relaxed text-stone-700">
                {adaptOut || "Results will appear here."}
              </pre>
            </div>
            <div className="border-t border-orange-400/25 pt-6">
              <button
                type="button"
                onClick={() => setStep(2)}
                className="text-sm font-semibold text-stone-700 underline-offset-2 hover:underline"
              >
                ← Back to Schedule
              </button>
            </div>
        </section>
        )}
        </div>
      </main>

      <footer className="mx-auto max-w-5xl space-y-3 px-4 py-8 text-center text-xs text-stone-600">
        {tiktokNotice && (
          <p className="rounded-lg border border-orange-400/40 bg-orange-200/40 px-3 py-2 text-stone-800">
            {tiktokNotice}
          </p>
        )}
        <p>
          <a
            href="/api/auth/tiktok"
            className="font-medium text-orange-900/90 underline-offset-2 hover:underline"
          >
            Connect TikTok (OAuth)
          </a>
          {tiktokLinked === true && (
            <span className="text-stone-500"> — linked on this machine</span>
          )}
          {tiktokLinked === false && (
            <span className="text-stone-500"> — not linked yet</span>
          )}
        </p>
        <p>
          Keep Ollama running in the background. If a request fails, pull a model:{" "}
          <code className="rounded border border-orange-400/45 bg-orange-300/50 px-1.5 py-0.5 font-mono text-[0.8rem] text-orange-950">
            ollama pull llama3.2
          </code>
        </p>
      </footer>
    </div>
  );
}
