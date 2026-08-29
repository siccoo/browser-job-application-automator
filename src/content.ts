import type { CandidateProfile, FormAnalysis, FormFieldInfo } from "./types";

const FIELD_PATTERNS: Record<keyof CandidateProfile, RegExp[]> = {
  fullName: [/full.?name/i, /^name$/i, /candidate.?name/i],
  email: [/e.?mail/i],
  phone: [/phone/i, /mobile/i, /telephone/i],
  location: [/location/i, /city/i, /address/i],
  linkedIn: [/linkedin/i],
  github: [/github/i],
  portfolio: [/portfolio/i, /website/i, /personal.?site/i],
};

function labelFor(input: HTMLInputElement | HTMLTextAreaElement): string {
  const explicit = input.id
    ? document.querySelector(`label[for="${CSS.escape(input.id)}"]`)
        ?.textContent
    : "";
  const wrapping = input.closest("label")?.textContent;
  return (
    explicit ||
    wrapping ||
    input.getAttribute("aria-label") ||
    input.getAttribute("placeholder") ||
    input.name ||
    ""
  ).trim();
}

function classify(
  input: HTMLInputElement | HTMLTextAreaElement,
): keyof CandidateProfile | null {
  const signal = [
    input.name,
    input.id,
    input.getAttribute("placeholder"),
    input.getAttribute("aria-label"),
    input.autocomplete,
    labelFor(input),
  ]
    .filter(Boolean)
    .join(" ");
  for (const [key, patterns] of Object.entries(FIELD_PATTERNS) as [
    keyof CandidateProfile,
    RegExp[],
  ][]) {
    if (patterns.some((pattern) => pattern.test(signal))) return key;
  }
  if (input.type === "email") return "email";
  if (input.type === "tel") return "phone";
  return null;
}

function allFields() {
  return Array.from(
    document.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>(
      'input:not([type="hidden"]):not([type="submit"]):not([type="button"]), textarea',
    ),
  );
}

function analyzeForm(): FormAnalysis {
  const fields: FormFieldInfo[] = allFields().flatMap((input) => {
    const key = classify(input);
    if (!key) return [];
    return [
      {
        selector: input.id
          ? `#${CSS.escape(input.id)}`
          : `${input.tagName.toLowerCase()}[name="${CSS.escape(input.name)}"]`,
        label: labelFor(input),
        type: input.type || "textarea",
        name: input.name,
        autocomplete: input.autocomplete || undefined,
      },
    ];
  });
  return {
    fields,
    detectedAt: Date.now(),
    pageTitle: document.title,
    url: location.href,
  };
}

function setNativeValue(
  element: HTMLInputElement | HTMLTextAreaElement,
  value: string,
) {
  const prototype =
    element instanceof HTMLTextAreaElement
      ? HTMLTextAreaElement.prototype
      : HTMLInputElement.prototype;
  Object.getOwnPropertyDescriptor(prototype, "value")?.set?.call(
    element,
    value,
  );
  element.dispatchEvent(new Event("input", { bubbles: true }));
  element.dispatchEvent(new Event("change", { bubbles: true }));
  element.dispatchEvent(new Event("blur", { bubbles: true }));
}

async function fillProfile(profile: CandidateProfile) {
  let filled = 0;
  for (const input of allFields()) {
    const key = classify(input);
    if (!key || !profile[key]) continue;
    setNativeValue(input, profile[key]);
    input.style.outline = "2px solid #12a8ff";
    filled++;
  }
  return filled;
}

function jobMatch(text: string) {
  const signals = [
    /javascript/i,
    /typescript/i,
    /react/i,
    /chrome extension/i,
    /browser automation/i,
    /playwright/i,
    /dom/i,
    /api/i,
    /testing/i,
    /ai/i,
  ];
  return Math.round(
    (signals.filter((r) => r.test(text)).length / signals.length) * 100,
  );
}

chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  (async () => {
    if (message?.type === "analyze")
      sendResponse({ ok: true, analysis: analyzeForm() });
    else if (message?.type === "fill-profile")
      sendResponse({
        ok: true,
        filled: await fillProfile(message.profile as CandidateProfile),
      });
    else if (message?.type === "analyze-job")
      sendResponse({
        ok: true,
        score: jobMatch(document.body.innerText),
        title: document.title,
      });
    else sendResponse({ ok: false, error: "Unknown message" });
  })().catch((error) => sendResponse({ ok: false, error: String(error) }));
  return true;
});
