import Link from "next/link";

export const metadata = {
  title: "Privacy Policy · Social Agent",
  description: "Privacy Policy for Social Agent.",
};

export default function PrivacyPage() {
  return (
    <main className="mx-auto max-w-2xl px-4 py-12 text-stone-800">
      <p className="text-sm text-stone-500">
        <Link href="/" className="text-orange-900 underline-offset-2 hover:underline">
          ← Back to app
        </Link>
      </p>
      <h1 className="mt-6 text-2xl font-semibold text-stone-900">Privacy Policy</h1>
      <p className="mt-2 text-sm text-stone-600">Last updated: April 12, 2026</p>

      <div className="mt-8 space-y-4 text-sm leading-relaxed">
        <p>
          Social Agent runs in your environment. Drafts, schedules, and similar data may be stored locally in your
          browser (for example in local storage) unless you configure otherwise.
        </p>
        <p>
          If you connect services (such as TikTok login), those providers process data under their own privacy
          policies. This app does not sell your personal information.
        </p>
        <p>
          Optional AI features may send prompts to a model you control (for example Ollama on your machine). Review
          that software&apos;s documentation for how it handles data.
        </p>
        <p>
          For questions about this policy, use the contact method you publish for your deployment (for example your
          site or repository).
        </p>
        <p className="text-stone-600">
          This is a minimal policy suitable for a small personal project. For a public product, consult a privacy
          professional and tailor this to your actual data practices.
        </p>
      </div>
    </main>
  );
}
