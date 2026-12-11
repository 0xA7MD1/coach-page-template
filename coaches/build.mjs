// يبني صفحة لكل مدرب من القالب: node coaches/build.mjs
// يغيّر كائن COACH فقط، ويضيف noindex وشريط "نموذج مقترح · غير رسمي".
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const tpl = readFileSync(join(here, "..", "index.html"), "utf8");
const list = JSON.parse(readFileSync(join(here, "coaches.json"), "utf8"));

const start = tpl.indexOf("const COACH = {");
const end = tpl.indexOf("\n};\n", start) + 3;
if (start < 0 || end < 3) throw new Error("COACH block not found");

const defaults = {
  sample: false, themeSwitcher: false, offer: null,
  stats: [], transformations: [], testimonials: [],
  currency: "ر.س", vatIncluded: true, subscribeUrl: "",
  gallery: [], links: { privacy: "", terms: "", refund: "" },
  steps: [
    { t: "راسلني واتساب", d: "قل لي هدفك ووضعك الحالي." },
    { t: "نتفق على الخطة", d: "نحدد التدريب اللي يناسب وقتك ومكانك." },
    { t: "ابدأ", d: "تستلم خطتك وتبدأ." },
    { t: "متابعة", d: "نتابع تقدّمك ونعدّل مع الوقت." }
  ],
  faq: [
    { q: "كيف أبدأ؟", a: "راسلني على واتساب من الزر اللي في الصفحة." },
    { q: "كم السعر؟", a: "حسب هدفك والباقة اللي تناسبك. راسلني وأعطيك التفاصيل." }
  ],
  sections: ["hero", "about", "packages", "steps", "faq"]
};

const escAttr = s => String(s).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");

for (const { slug, coach } of list) {
  const c = { ...defaults, ...coach };
  c.social = { instagram: "", x: "", tiktok: "", snapchat: "", youtube: "", ...(coach.social || {}) };
  c.notice = `نموذج صفحة مقترح لـ ${c.name} · غير رسمي`;
  let html = tpl.slice(0, start) + "const COACH = " + JSON.stringify(c, null, 2) + ";" + tpl.slice(end);
  html = html.replace('<meta name="viewport" content="width=device-width, initial-scale=1">',
    '<meta name="viewport" content="width=device-width, initial-scale=1">\n<meta name="robots" content="noindex,nofollow">');
  html = html.replace("<title>صفحة المدرب</title>", `<title>${escAttr(c.name)} | ${escAttr(c.title)}</title>`);
  html = html.replace(/<meta name="claude:search"[^>]*>\n/, "");
  html = html.replace(`<body data-theme="midnight">`, `<body data-theme="${c.theme}">`);
  const dir = join(here, slug);
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, "index.html"), html);
  console.log("built", slug);
}
