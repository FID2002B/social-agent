/**
 * Strip * / ** markdown clutter from model output. Keep **...** only for real cautions/warnings.
 */
const KEEP_BOLD =
  /^(caution|warnings?|important|disclaimer|do not\b|don't\b|never\b|not (medical|legal|financial) advice|verify with|always verify|seek professional|note\s*:|remember\s*:)/i;

function keepBoldBlock(inner: string): boolean {
  const t = inner.trim();
  if (KEEP_BOLD.test(t)) return true;
  if (/\b(caution|warning)\s*:/i.test(t)) return true;
  return false;
}

const MARK = "___SOCIAL_AGENT_BOLD___";

export function trimAsteriskMarkdown(text: string): string {
  let s = text.replace(/^(\s*)\*\s+/gm, "$1- ");

  const preserved: string[] = [];
  s = s.replace(/\*\*([\s\S]*?)\*\*/g, (full, inner: string) => {
    if (keepBoldBlock(inner)) {
      const i = preserved.length;
      preserved.push(`**${inner.trim()}**`);
      return `${MARK}${i}${MARK}`;
    }
    return inner.trim();
  });

  s = s.replace(/(?<!\*)\*([^*\n]+?)\*(?!\*)/g, "$1");

  preserved.forEach((chunk, i) => {
    s = s.split(`${MARK}${i}${MARK}`).join(chunk);
  });

  return s;
}
