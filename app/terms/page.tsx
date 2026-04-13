import Link from "next/link";

export const metadata = {
  title: "Terms of Service · Social Agent",
  description: "Terms of Service for Social Agent.",
};

export default function TermsPage() {
  return (
    <main className="mx-auto max-w-2xl px-4 py-12 text-stone-800">
      <p className="text-sm text-stone-500">
        <Link href="/" className="text-orange-900 underline-offset-2 hover:underline">
          ← Back to app
        </Link>
      </p>
      <h1 className="mt-6 text-2xl font-semibold text-stone-900">Terms of Service</h1>
      <p className="mt-2 text-sm text-stone-600">Last updated: April 12, 2026</p>

      <div className="mt-8 space-y-4 text-sm leading-relaxed">
        <p>
          Social Agent is software you run yourself (for example on your computer) to help research, draft, and
          organize social content. It may connect optional third-party services (such as TikTok or local AI tools)
          according to their own terms.
        </p>
        <p>
          The app is provided &quot;as is,&quot; without warranties of any kind. You are responsible for your own
          content, compliance with platform rules, and how you use generated text. Do not use the app for anything
          unlawful, harassing, or misleading.
        </p>
        <p>
          These terms may change; the date above will be updated when they do. Continued use after changes means you
          accept the updated terms.
        </p>
        <p className="text-stone-600">
          This is a simple summary for developers and app-store style listings. It is not legal advice. For a
          production product, have a lawyer review your terms.
        </p>
      </div>
    </main>
  );
}
