// Interface language. English is the source text; Telugu strings are looked up by the English
// text in te.js, so adding a language means adding one file like it.
import te from './te.js';

let saved = null;
try {
  saved = localStorage.vamsamLang;
} catch {
  // storage unavailable (private mode): stay in English
}
export const lang = saved === 'te' ? 'te' : 'en';
// locale for dates: Telugu month names in Telugu, day-month order in English
export const dateLocale = lang === 'te' ? 'te' : 'en-GB';

// tr(`Hello {0}`, name): translate, then fill in the numbered values
export function tr(text, ...values) {
  let out = lang === 'te' && text in te ? te[text] : text;
  values.forEach((value, index) => {
    out = out.replaceAll('{' + index + '}', () => value);
  });
  return out;
}

// Translate the fixed text in the page markup: text, placeholders and screen-reader labels.
export function translatePage() {
  if (lang !== 'te') return;
  document.documentElement.lang = 'te';
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let node; (node = walker.nextNode());) {
    const key = node.nodeValue.trim();
    if (key && key in te && !node.parentElement.closest('script,style'))
      node.nodeValue = node.nodeValue.replace(key, () => te[key]);
  }
  for (const element of document.querySelectorAll('[placeholder],[aria-label]'))
    for (const name of ['placeholder', 'aria-label']) {
      const value = element.getAttribute(name);
      if (value && value in te) element.setAttribute(name, te[value]);
    }
}

export function setLanguage(next) {
  try {
    localStorage.vamsamLang = next;
  } catch {
    return;
  }
  location.reload();
}
