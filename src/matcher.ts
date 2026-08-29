import type { CandidateProfile, DetectedField, FieldKind } from './types';

const rules: Array<{ kind: FieldKind; patterns: RegExp[] }> = [
  { kind: 'firstName', patterns: [/first.?name/i, /given.?name/i, /^fname$/i] },
  { kind: 'lastName', patterns: [/last.?name/i, /surname/i, /family.?name/i, /^lname$/i] },
  { kind: 'fullName', patterns: [/full.?name/i, /^name$/i, /candidate.?name/i] },
  { kind: 'email', patterns: [/e.?mail/i, /emailaddress/i] },
  { kind: 'phone', patterns: [/phone/i, /mobile/i, /telephone/i, /tel/i] },
  { kind: 'location', patterns: [/location/i, /city/i, /address/i, /country/i] },
  { kind: 'linkedin', patterns: [/linkedin/i] },
  { kind: 'github', patterns: [/github/i] },
  { kind: 'portfolio', patterns: [/portfolio/i, /website/i, /personal.?site/i] },
  { kind: 'summary', patterns: [/summary/i, /about/i, /cover.?letter/i, /introduction/i] }
];

export function inferKind(text: string): { kind: FieldKind; score: number } {
  let best: { kind: FieldKind; score: number } = { kind: 'unknown', score: 0 };
  for (const rule of rules) {
    const score = rule.patterns.reduce((n, pattern) => n + (pattern.test(text) ? 35 : 0), 0);
    if (score > best.score) best = { kind: rule.kind, score };
  }
  return best;
}

export function detectFields(root: ParentNode = document): DetectedField[] {
  return Array.from(root.querySelectorAll<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>(
    'input:not([type=hidden]):not([type=submit]):not([type=button]), textarea, select'
  )).map((field, index) => {
    if (!field.id) field.setAttribute('data-jaa-field', String(index));
    const label = field.id ? root.querySelector(`label[for="${CSS.escape(field.id)}"]`)?.textContent ?? '' : '';
    const signal = [label, field.getAttribute('aria-label') ?? '', field.getAttribute('placeholder') ?? '', field.getAttribute('name') ?? '', field.getAttribute('autocomplete') ?? '', field.id].join(' ');
    const result = inferKind(signal);
    return {
      selector: field.id ? `#${CSS.escape(field.id)}` : `[data-jaa-field="${index}"]`,
      label: label.trim() || field.getAttribute('aria-label') || field.getAttribute('placeholder') || 'Unnamed field',
      name: field.getAttribute('name') ?? '',
      kind: result.kind,
      score: Math.min(result.score, 100)
    };
  });
}

export function fillField(field: HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement, value: string) {
  const proto = field instanceof HTMLTextAreaElement ? HTMLTextAreaElement.prototype : field instanceof HTMLSelectElement ? HTMLSelectElement.prototype : HTMLInputElement.prototype;
  Object.getOwnPropertyDescriptor(proto, 'value')?.set?.call(field, value);
  field.dispatchEvent(new Event('input', { bubbles: true }));
  field.dispatchEvent(new Event('change', { bubbles: true }));
  field.dispatchEvent(new Event('blur', { bubbles: true }));
}

export function profileValue(kind: FieldKind, profile: CandidateProfile): string {
  switch (kind) {
    case 'firstName': return profile.firstName;
    case 'lastName': return profile.lastName;
    case 'fullName': return `${profile.firstName} ${profile.lastName}`.trim();
    case 'email': return profile.email;
    case 'phone': return profile.phone;
    case 'location': return profile.location;
    case 'linkedin': return profile.linkedin;
    case 'github': return profile.github;
    case 'portfolio': return profile.portfolio;
    case 'summary': return profile.summary;
    default: return '';
  }
}

export function calculateJobMatch(text: string): number {
  const signals = [/javascript/i, /typescript/i, /react/i, /chrome extension/i, /browser automation/i, /playwright/i, /dom/i, /api/i, /testing/i, /ai/i];
  return Math.round((signals.filter((signal) => signal.test(text)).length / signals.length) * 100);
}
